import crypto from 'node:crypto';
import type { Request, Response, NextFunction } from 'express';
import rateLimit from 'express-rate-limit';
import jwt from 'jsonwebtoken';
import { type SafeUserDTO, userRepository } from '../db';
import type { UserRole } from '../models/User';

const EPHEMERAL_FALLBACK_SECRET = crypto.randomBytes(32).toString('hex');

function getJwtSecret(): string {
  const configured = process.env.JWT_SECRET?.trim();
  return configured && configured.length >= 16 ? configured : EPHEMERAL_FALLBACK_SECRET;
}

export interface AuthTokenPayload {
  sub: string;
  email: string;
  role: UserRole;
}

export interface AuthenticatedRequest extends Request {
  authUser?: SafeUserDTO;
}

export const ADMIN_COOKIE_NAME = 'admin_token';
export const USER_COOKIE_NAME = 'user_token';

const TOKEN_MAX_AGE_SEC = 2 * 60 * 60; // 2 hours

export function signAuthToken(user: SafeUserDTO): string {
  const payload: AuthTokenPayload = {
    sub: user.id,
    email: user.email,
    role: user.role,
  };
  return jwt.sign(payload, getJwtSecret(), {
    algorithm: 'HS256',
    expiresIn: '2h',
  });
}

export function setSecureAuthCookie(
  res: Response,
  cookieName: string,
  token: string
): void {
  const cookie = `${cookieName}=${encodeURIComponent(token)}; Path=/; Max-Age=${TOKEN_MAX_AGE_SEC}; HttpOnly; Secure; SameSite=None; Partitioned`;
  res.append('Set-Cookie', cookie);
}

export function clearSecureAuthCookie(res: Response, cookieName: string): void {
  const cookie = `${cookieName}=; Path=/; Max-Age=0; Expires=Thu, 01 Jan 1970 00:00:00 GMT; HttpOnly; Secure; SameSite=None; Partitioned`;
  res.append('Set-Cookie', cookie);
}

/**
 * Verifies same-origin or explicit X-Requested-With header on mutating cookie routes
 * to defend against cross-site request forgery.
 */
export function verifyMutationOrigin(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  if (req.method === 'GET' || req.method === 'HEAD' || req.method === 'OPTIONS') {
    next();
    return;
  }

  const xRequestedWith = req.headers['x-requested-with'];
  if (typeof xRequestedWith === 'string' && xRequestedWith.toLowerCase() === 'xmlhttprequest') {
    next();
    return;
  }

  const origin = req.headers.origin;
  const host = (req.headers['x-forwarded-host'] as string | undefined) || req.headers.host;
  if (origin && host) {
    try {
      const originHost = new URL(origin).host;
      if (originHost === host) {
        next();
        return;
      }
    } catch {
      res.status(403).json({ error: 'Invalid request origin.' });
      return;
    }
  }

  // Allow direct same-origin API clients (e.g. curl/Postman with no browser Origin header)
  if (!origin) {
    next();
    return;
  }

  res.status(403).json({ error: 'Cross-origin request rejected.' });
}

function extractToken(req: Request, cookieName: string): string | null {
  const fromCookie = req.cookies?.[cookieName];
  if (typeof fromCookie === 'string' && fromCookie.length > 0) {
    return fromCookie;
  }

  const authHeader = req.headers.authorization;
  if (typeof authHeader === 'string' && authHeader.startsWith('Bearer ')) {
    const bearerToken = authHeader.slice(7).trim();
    if (bearerToken.length > 0) {
      return bearerToken;
    }
  }

  return null;
}

/**
 * Protects all /api/admin/* authenticated routes by verifying the JWT
 * and confirming the caller holds an active admin or superadmin role.
 */
export async function verifyAdmin(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  const token = extractToken(req, ADMIN_COOKIE_NAME);
  if (!token) {
    res.status(401).json({ error: 'Admin authentication required.' });
    return;
  }

  try {
    const decoded = jwt.verify(token, getJwtSecret(), {
      algorithms: ['HS256'],
    }) as AuthTokenPayload;

    if (decoded.role !== 'admin' && decoded.role !== 'superadmin') {
      res.status(403).json({ error: 'Admin role required.' });
      return;
    }

    const user = await userRepository.findById(decoded.sub);
    if (!user || (user.role !== 'admin' && user.role !== 'superadmin')) {
      res.status(403).json({ error: 'Admin access revoked or account not found.' });
      return;
    }

    req.authUser = user;
    next();
  } catch {
    res.status(401).json({ error: 'Invalid or expired admin session.' });
  }
}

export async function verifyUser(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  const token = extractToken(req, USER_COOKIE_NAME);
  if (!token) {
    res.status(401).json({ error: 'User authentication required.' });
    return;
  }

  try {
    const decoded = jwt.verify(token, getJwtSecret(), {
      algorithms: ['HS256'],
    }) as AuthTokenPayload;

    const user = await userRepository.findById(decoded.sub);
    if (!user) {
      res.status(401).json({ error: 'Account not found.' });
      return;
    }

    req.authUser = user;
    next();
  } catch {
    res.status(401).json({ error: 'Invalid or expired user session.' });
  }
}

/**
 * Brute-force protection: blocks an IP for 15 minutes after 5 failed admin login attempts.
 */
export const adminLoginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  skipSuccessfulRequests: true,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: {
    error: 'Too many failed login attempts. Your IP is blocked for 15 minutes.',
  },
});

export const userLoginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  skipSuccessfulRequests: true,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: {
    error: 'Too many failed login attempts. Please wait 15 minutes and try again.',
  },
});
