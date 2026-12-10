import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import { Router, type Response } from 'express';
import { isMongoConnected, userRepository } from '../db';
import {
  ADMIN_COOKIE_NAME,
  AuthenticatedRequest,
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
  const raw = process.env.ADMIN_INVITE_CODE;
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
