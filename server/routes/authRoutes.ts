import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { Router, type Response } from 'express';
import { isMongoConnected, userRepository } from '../db';
import {
  ADMIN_COOKIE_NAME,
  type AuthenticatedRequest,
  USER_COOKIE_NAME,
  adminLoginLimiter,
  clearSecureAuthCookie,
  setSecureAuthCookie,
  signAuthToken,
  userLoginLimiter,
  verifyAdmin,
  verifyMutationOrigin,
  verifyUser,
} from '../middleware/auth';

const router = Router();
router.use(verifyMutationOrigin);

const FIREBASE_PROJECT_ID = 'suryajeetlogistics';
const FIREBASE_CERTS_URL =
  'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com';
const DEFAULT_ADMIN_OWNER_EMAIL = 'chaturvedi.akash21@gmail.com';

let cachedFirebaseCerts: Record<string, string> | null = null;
let cachedFirebaseCertsExpiresAt = 0;

async function getFirebasePublicCerts(): Promise<Record<string, string>> {
  const now = Date.now();
  if (cachedFirebaseCerts && now < cachedFirebaseCertsExpiresAt) {
    return cachedFirebaseCerts;
  }

  const response = await fetch(FIREBASE_CERTS_URL);
  if (!response.ok) {
    throw new Error('Failed to fetch Firebase public signing certificates.');
  }

  const cacheControl = response.headers.get('cache-control') || '';
  const maxAgeMatch = /max-age=(\d+)/i.exec(cacheControl);
  const maxAgeMs = maxAgeMatch ? Number(maxAgeMatch[1]) * 1000 : 30 * 60 * 1000;

  const certs = (await response.json()) as Record<string, string>;
  cachedFirebaseCerts = certs;
  cachedFirebaseCertsExpiresAt = now + Math.min(maxAgeMs, 60 * 60 * 1000);
  return certs;
}

interface VerifiedFirebaseIdentity {
  uid: string;
  email: string;
  name: string;
}

async function verifyFirebaseIdToken(idToken: string): Promise<VerifiedFirebaseIdentity> {
  const decodedHeader = jwt.decode(idToken, { complete: true });
  if (
    !decodedHeader ||
    typeof decodedHeader !== 'object' ||
    decodedHeader.header?.alg !== 'RS256' ||
    typeof decodedHeader.header?.kid !== 'string'
  ) {
    throw new Error('Invalid Firebase token header.');
  }

  const certs = await getFirebasePublicCerts();
  const cert = certs[decodedHeader.header.kid];
  if (!cert) {
    throw new Error('Unknown Firebase signing key.');
  }

  const payload = jwt.verify(idToken, cert, {
    algorithms: ['RS256'],
    audience: FIREBASE_PROJECT_ID,
    issuer: `https://securetoken.google.com/${FIREBASE_PROJECT_ID}`,
  }) as jwt.JwtPayload;

  if (
    typeof payload.sub !== 'string' ||
    !payload.sub ||
    typeof payload.email !== 'string' ||
    !payload.email ||
    payload.email_verified !== true
  ) {
    throw new Error('Firebase account must have a verified email address.');
  }

  return {
    uid: payload.sub,
    email: payload.email.trim().toLowerCase(),
    name:
      typeof payload.name === 'string' && payload.name.trim().length >= 2
        ? payload.name.trim()
        : payload.email.split('@')[0],
  };
}

function getConfiguredOwnerEmails(): Set<string> {
  const raw = process.env.ADMIN_OWNER_EMAIL || DEFAULT_ADMIN_OWNER_EMAIL;
  return new Set(
    raw
      .split(',')
      .map((entry) => entry.trim().toLowerCase())
      .filter(Boolean)
  );
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
let bootstrapInProgress = false;

function isValidString(value: unknown, minLen: number, maxLen: number): value is string {
  return (
    typeof value === 'string' &&
    value.trim().length >= minLen &&
    value.trim().length <= maxLen
  );
}

function timingSafeMatch(input: string, expected: string): boolean {
  const hashA = crypto.createHash('sha256').update(input).digest();
  const hashB = crypto.createHash('sha256').update(expected).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function getConfiguredInviteCode(): string {
  const raw = process.env.ADMIN_INVITE_CODE || process.env.admin_invite_code;
  if (!raw) return '';
  const trimmed = raw.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1).trim();
  }
  return trimmed;
}

/**
 * GET /api/auth/status
 * Public non-sensitive status for rendering invite-code vs first-run admin setup UX.
 */
router.get('/auth/status', async (_req, res: Response) => {
  try {
    const inviteCodeConfigured = Boolean(getConfiguredInviteCode());
    const hasAdmin = await userRepository.hasAnyAdmin();
    res.json({
      storageMode: isMongoConnected() ? 'mongodb' : 'memory',
      inviteCodeConfigured,
      hasAdmin,
      canBootstrapFirstAdmin: !inviteCodeConfigured && !hasAdmin,
    });
  } catch {
    res.status(500).json({ error: 'Failed to inspect auth status.' });
  }
});

/**
 * POST /api/admin/bootstrap
 * One-time first-run admin claim route when ADMIN_INVITE_CODE is unset and no admin exists yet.
 * Automatically locks once claimed or once ADMIN_INVITE_CODE is configured.
 */
router.post('/admin/bootstrap', async (req, res: Response) => {
  if (getConfiguredInviteCode()) {
    res.status(403).json({
      error: 'Invite code mode is active. Use /api/admin/signup with your ADMIN_INVITE_CODE.',
    });
    return;
  }

  if (bootstrapInProgress) {
    res.status(409).json({ error: 'Admin setup is already in progress.' });
    return;
  }

  bootstrapInProgress = true;
  try {
    const hasAdmin = await userRepository.hasAnyAdmin();
    if (hasAdmin) {
      res.status(403).json({
        error: 'An admin account has already been claimed. Set ADMIN_INVITE_CODE to add more admins.',
      });
      return;
    }

    const { name, email, password } = req.body ?? {};
    if (!isValidString(name, 2, 120)) {
      res.status(400).json({ error: 'Name must be between 2 and 120 characters.' });
      return;
    }
    if (!isValidString(email, 5, 254) || !EMAIL_REGEX.test(email.trim())) {
      res.status(400).json({ error: 'Please provide a valid email address.' });
      return;
    }
    if (!isValidString(password, 8, 128)) {
      res.status(400).json({ error: 'Password must be at least 8 characters long.' });
      return;
    }

    const existing = await userRepository.findByEmailWithPassword(email);
    if (existing) {
      res.status(409).json({ error: 'An account with this email already exists.' });
      return;
    }

    const adminUser = await userRepository.createUser({
      name,
      email,
      password,
      role: 'superadmin',
    });

    const token = signAuthToken(adminUser);
    setSecureAuthCookie(res, ADMIN_COOKIE_NAME, token);

    res.status(201).json({
      message: 'Initial admin account created.',
      user: adminUser,
      sessionToken: token,
    });
  } catch {
    res.status(500).json({ error: 'Unable to complete initial admin setup.' });
  } finally {
    bootstrapInProgress = false;
  }
});

/**
 * POST /api/admin/signup
 * Requires inviteCode in request body matching process.env.ADMIN_INVITE_CODE.
 * Only creates an account with role: 'admin' if the code matches.
 */
router.post('/admin/signup', async (req, res: Response) => {
  try {
    const expectedInviteCode = getConfiguredInviteCode();
    if (!expectedInviteCode) {
      res.status(403).json({
        error:
          'ADMIN_INVITE_CODE is not configured on the server. Configure it in Secrets or use first-run admin setup if no admin exists yet.',
      });
      return;
    }

    const { name, email, password, inviteCode } = req.body ?? {};

    if (!isValidString(inviteCode, 1, 256)) {
      res.status(400).json({ error: 'A valid admin invite code is required.' });
      return;
    }

    if (!timingSafeMatch(inviteCode.trim(), expectedInviteCode)) {
      res.status(403).json({ error: 'Invalid admin invite code.' });
      return;
    }

    if (!isValidString(name, 2, 120)) {
      res.status(400).json({ error: 'Name must be between 2 and 120 characters.' });
      return;
    }
    if (!isValidString(email, 5, 254) || !EMAIL_REGEX.test(email.trim())) {
      res.status(400).json({ error: 'Please provide a valid email address.' });
      return;
    }
    if (!isValidString(password, 8, 128)) {
      res.status(400).json({ error: 'Password must be at least 8 characters long.' });
      return;
    }

    const existing = await userRepository.findByEmailWithPassword(email);
    if (existing) {
      res.status(409).json({ error: 'An account with this email already exists.' });
      return;
    }

    const adminUser = await userRepository.createUser({
      name,
      email,
      password,
      role: 'admin',
    });

    const token = signAuthToken(adminUser);
    setSecureAuthCookie(res, ADMIN_COOKIE_NAME, token);

    res.status(201).json({
      message: 'Admin account created successfully.',
      user: adminUser,
      sessionToken: token,
    });
  } catch {
    res.status(500).json({ error: 'Failed to create admin account.' });
  }
});

/**
 * POST /api/admin/login
 * Rate-limited to 5 failed attempts per IP every 15 minutes.
 * Verifies password hash and admin/superadmin role, then issues JWT in HTTP-only Secure SameSite=Strict cookie.
 */
router.post('/admin/login', adminLoginLimiter, async (req, res: Response) => {
  try {
    const { email, password } = req.body ?? {};
    if (!isValidString(email, 5, 254) || !isValidString(password, 1, 128)) {
      res.status(400).json({ error: 'Email and password are required.' });
      return;
    }

    const userRecord = await userRepository.findByEmailWithPassword(email);
    if (!userRecord) {
      const hasAdmin = await userRepository.hasAnyAdmin();
      if (!hasAdmin) {
        res.status(401).json({
          error:
            'No admin account exists in the current store yet. Use the Admin Signup tab with your invite code (or Sign in with Google) to access the Admin Dashboard.',
        });
        return;
      }
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }

    const isPasswordValid = await bcrypt.compare(password, userRecord.passwordHash);
    if (!isPasswordValid) {
      await userRepository.incrementFailedAttempts(userRecord.id);
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }

    if (userRecord.role !== 'admin' && userRecord.role !== 'superadmin') {
      await userRepository.incrementFailedAttempts(userRecord.id);
      res.status(403).json({ error: 'Admin privileges are required to sign in here.' });
      return;
    }

    const updatedUser = await userRepository.recordSuccessfulLogin(userRecord.id);
    if (!updatedUser) {
      res.status(500).json({ error: 'Failed to finalize admin login.' });
      return;
    }

    const token = signAuthToken(updatedUser);
    setSecureAuthCookie(res, ADMIN_COOKIE_NAME, token);

    res.json({
      message: 'Admin login successful.',
      user: updatedUser,
      sessionToken: token,
    });
  } catch {
    res.status(500).json({ error: 'Unable to process admin login.' });
  }
});

/**
 * POST /api/admin/firebase-login
 * Cryptographically verifies a Firebase Auth ID token and authorizes the workspace owner
 * or any existing admin account to issue a server-signed admin session JWT.
 */
router.post('/admin/firebase-login', adminLoginLimiter, async (req, res: Response) => {
  try {
    const { idToken } = req.body ?? {};
    if (!isValidString(idToken, 40, 8192)) {
      res.status(400).json({ error: 'A valid Firebase authentication token is required.' });
      return;
    }

    const identity = await verifyFirebaseIdToken(idToken.trim());
    const ownerEmails = getConfiguredOwnerEmails();
    const isOwner = ownerEmails.has(identity.email);

    let existing = await userRepository.findByEmailWithPassword(identity.email);
    if (!isOwner && (!existing || (existing.role !== 'admin' && existing.role !== 'superadmin'))) {
      res.status(403).json({
        error:
          'This Google account does not have admin privileges. Sign in with the workspace owner account or create an admin account with your invite code.',
      });
      return;
    }

    let adminUser;
    if (!existing) {
      const randomPassword = crypto.randomBytes(32).toString('hex');
      adminUser = await userRepository.createUser({
        name: identity.name,
        email: identity.email,
        password: randomPassword,
        role: 'superadmin',
      });
      adminUser = (await userRepository.recordSuccessfulLogin(adminUser.id)) ?? adminUser;
    } else {
      adminUser = (await userRepository.recordSuccessfulLogin(existing.id)) ?? {
        id: existing.id,
        name: existing.name,
        email: existing.email,
        role: existing.role,
        failedLoginAttempts: 0,
        lastLoginAt: new Date().toISOString(),
        createdAt: existing.createdAt,
      };
    }

    const token = signAuthToken(adminUser);
    setSecureAuthCookie(res, ADMIN_COOKIE_NAME, token);

    res.json({
      message: 'Admin Google sign-in verified.',
      user: adminUser,
      sessionToken: token,
    });
  } catch (err) {
    const message =
      err instanceof Error && err.message.includes('Firebase')
        ? err.message
        : 'Could not verify Google admin credentials. Please try again.';
    res.status(401).json({ error: message });
  }
});

/**
 * Protected Admin Routes — all guarded by verifyAdmin middleware
 */
router.use('/admin', verifyAdmin);

router.get('/admin/me', (req: AuthenticatedRequest, res: Response) => {
  res.json({ user: req.authUser });
});

router.get('/admin/dashboard', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const accounts = await userRepository.listAllSafeUsers();
    const adminCount = accounts.filter(
      (u) => u.role === 'admin' || u.role === 'superadmin'
    ).length;
    const totalFailedAttempts = accounts.reduce(
      (sum, u) => sum + (u.failedLoginAttempts || 0),
      0
    );

    res.json({
      admin: req.authUser,
      storageMode: isMongoConnected() ? 'mongodb' : 'memory',
      stats: {
        totalAccounts: accounts.length,
        adminAccounts: adminCount,
        standardUsers: accounts.length - adminCount,
        recordedFailedAttempts: totalFailedAttempts,
      },
      accounts,
    });
  } catch {
    res.status(500).json({ error: 'Failed to load admin dashboard.' });
  }
});

router.post('/admin/logout', (_req: AuthenticatedRequest, res: Response) => {
  clearSecureAuthCookie(res, ADMIN_COOKIE_NAME);
  res.json({ message: 'Signed out of admin session.' });
});

/**
 * Customer / User Auth Routes
 */
router.post('/user/signup', async (req, res: Response) => {
  try {
    const { name, email, password } = req.body ?? {};
    if (!isValidString(name, 2, 120)) {
      res.status(400).json({ error: 'Name must be between 2 and 120 characters.' });
      return;
    }
    if (!isValidString(email, 5, 254) || !EMAIL_REGEX.test(email.trim())) {
      res.status(400).json({ error: 'Please provide a valid email address.' });
      return;
    }
    if (!isValidString(password, 8, 128)) {
      res.status(400).json({ error: 'Password must be at least 8 characters long.' });
      return;
    }

    const existing = await userRepository.findByEmailWithPassword(email);
    if (existing) {
      res.status(409).json({ error: 'An account with this email already exists.' });
      return;
    }

    const created = await userRepository.createUser({
      name,
      email,
      password,
      role: 'user',
    });

    const token = signAuthToken(created);
    setSecureAuthCookie(res, USER_COOKIE_NAME, token);

    res.status(201).json({
      message: 'User account created successfully.',
      user: created,
      sessionToken: token,
    });
  } catch {
    res.status(500).json({ error: 'Failed to create user account.' });
  }
});

router.post('/user/login', userLoginLimiter, async (req, res: Response) => {
  try {
    const { email, password } = req.body ?? {};
    if (!isValidString(email, 5, 254) || !isValidString(password, 1, 128)) {
      res.status(400).json({ error: 'Email and password are required.' });
      return;
    }

    const userRecord = await userRepository.findByEmailWithPassword(email);
    if (!userRecord) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }

    const isPasswordValid = await bcrypt.compare(password, userRecord.passwordHash);
    if (!isPasswordValid) {
      await userRepository.incrementFailedAttempts(userRecord.id);
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }

    const updatedUser = await userRepository.recordSuccessfulLogin(userRecord.id);
    if (!updatedUser) {
      res.status(500).json({ error: 'Failed to finalize login.' });
      return;
    }

    const token = signAuthToken(updatedUser);
    setSecureAuthCookie(res, USER_COOKIE_NAME, token);

    res.json({
      message: 'Signed in successfully.',
      user: updatedUser,
      sessionToken: token,
    });
  } catch {
    res.status(500).json({ error: 'Unable to process login.' });
  }
});

router.get('/user/me', verifyUser, (req: AuthenticatedRequest, res: Response) => {
  res.json({ user: req.authUser });
});

router.post('/user/logout', (_req, res: Response) => {
  clearSecureAuthCookie(res, USER_COOKIE_NAME);
  res.json({ message: 'Signed out successfully.' });
});

export default router;
