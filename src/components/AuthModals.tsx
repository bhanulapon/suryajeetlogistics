import { useEffect, useState, FormEvent } from 'react';
import {
  X,
  Shield,
  User,
  Lock,
  Mail,
  KeyRound,
  AlertCircle,
  LogOut,
  RefreshCw,
  Check,
} from 'lucide-react';
import { signInWithPopup, signOut } from 'firebase/auth';
import { auth, googleProvider } from '../lib/firebase';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: 'user' | 'admin' | 'superadmin';
  failedLoginAttempts: number;
  lastLoginAt: string | null;
  createdAt: string;
  authProvider?: 'firebase' | 'express';
}

interface AuthStatus {
  storageMode: 'mongodb' | 'memory';
  inviteCodeConfigured: boolean;
  hasAdmin: boolean;
  canBootstrapFirstAdmin: boolean;
}

interface AdminDashboardData {
  admin: AuthUser;
  storageMode: 'mongodb' | 'memory';
  stats: {
    totalAccounts: number;
    adminAccounts: number;
    standardUsers: number;
    recordedFailedAttempts: number;
  };
  accounts: AuthUser[];
}

interface AuthModalProps {
  portal: 'user' | 'admin' | null;
  onClose: () => void;
  currentUser: AuthUser | null;
  userToken: string | null;
  onUserAuthChange: (user: AuthUser | null, token: string | null) => void;
  currentAdmin: AuthUser | null;
  adminToken: string | null;
  onAdminAuthChange: (admin: AuthUser | null, token: string | null) => void;
}

async function apiFetch<T>(
  url: string,
  options: RequestInit = {},
  bearerToken?: string | null
): Promise<{ ok: boolean; status: number; data: T & { error?: string } }> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'X-Requested-With': 'XMLHttpRequest',
    ...(options.headers as Record<string, string> | undefined),
  };

  if (bearerToken) {
    headers.Authorization = `Bearer ${bearerToken}`;
  }

  try {
    const response = await fetch(url, {
      ...options,
      credentials: 'include',
      headers,
    });

    const data = (await response.json().catch(() => ({}))) as T & { error?: string };
    return { ok: response.ok, status: response.status, data };
  } catch {
    return {
      ok: false,
      status: 0,
      data: { error: 'Could not reach the authentication server. Please try again.' } as T & {
        error?: string;
      },
    };
  }
}

export default function AuthModals({
  portal,
  onClose,
  currentUser,
  userToken,
  onUserAuthChange,
  currentAdmin,
  adminToken,
  onAdminAuthChange,
}: AuthModalProps) {
  const [authStatus, setAuthStatus] = useState<AuthStatus | null>(null);
  const [tab, setTab] = useState<'login' | 'signup' | 'bootstrap'>('login');

  // Form fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [inviteCode, setInviteCode] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successNote, setSuccessNote] = useState('');

  // Admin dashboard state
  const [dashboard, setDashboard] = useState<AdminDashboardData | null>(null);
  const [loadingDashboard, setLoadingDashboard] = useState(false);

  useEffect(() => {
    if (!portal) return;
    setError('');
    setSuccessNote('');
    setPassword('');
    setInviteCode('');
    setTab('login');

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';

    if (portal === 'admin') {
      apiFetch<AuthStatus>('/api/auth/status').then(({ ok, data }) => {
        if (ok) {
          setAuthStatus(data);
          if (!data.hasAdmin) {
            setTab(data.canBootstrapFirstAdmin ? 'bootstrap' : 'signup');
          }
        }
      });
    }

    return () => {
      document.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
    };
  }, [portal, onClose]);

  const loadAdminDashboard = async (tokenOverride?: string | null) => {
    setLoadingDashboard(true);
    setError('');
    const { ok, data } = await apiFetch<AdminDashboardData>(
      '/api/admin/dashboard',
      { method: 'GET' },
      tokenOverride ?? adminToken
    );
    setLoadingDashboard(false);
    if (ok) {
      setDashboard(data);
    } else {
      setError(data.error || 'Could not load admin dashboard.');
    }
  };

  useEffect(() => {
    if (portal === 'admin' && currentAdmin) {
      loadAdminDashboard(adminToken);
    }
  }, [portal, currentAdmin, adminToken]);

  if (!portal) return null;

  const isAdminPortal = portal === 'admin';

  const handleUserSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessNote('');

    const endpoint = tab === 'signup' ? '/api/user/signup' : '/api/user/login';
    const body =
      tab === 'signup'
        ? { name: name.trim(), email: email.trim(), password }
        : { email: email.trim(), password };

    setSubmitting(true);
    const { ok, data } = await apiFetch<{ user: AuthUser; sessionToken?: string }>(endpoint, {
      method: 'POST',
      body: JSON.stringify(body),
    });
    setSubmitting(false);

    if (!ok) {
      setError(data.error || 'Authentication failed.');
      return;
    }

    onUserAuthChange({ ...data.user, authProvider: 'express' }, data.sessionToken ?? null);
    setPassword('');
    onClose();
  };

  const handleGoogleUserSignIn = async () => {
    setError('');
    setSuccessNote('');
    setSubmitting(true);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const fbUser = result.user;
      const mappedUser: AuthUser = {
        id: fbUser.uid,
        name: fbUser.displayName || fbUser.email?.split('@')[0] || 'Customer',
        email: fbUser.email || '',
        role: 'user',
        failedLoginAttempts: 0,
        lastLoginAt: new Date().toISOString(),
        createdAt: fbUser.metadata.creationTime || new Date().toISOString(),
        authProvider: 'firebase',
      };
      onUserAuthChange(mappedUser, null);
      onClose();
    } catch (err) {
      const code =
        typeof err === 'object' && err !== null && 'code' in err
          ? String((err as { code?: unknown }).code)
          : '';
      if (code === 'auth/popup-closed-by-user') {
        setError('Google sign-in popup was closed before completing sign-in.');
      } else if (code === 'auth/operation-not-allowed') {
        setError(
          'Google Sign-In is not enabled yet in Firebase project "suryajeetlogistics". Enable Google in Firebase Console → Authentication → Sign-in method.'
        );
      } else if (code === 'auth/unauthorized-domain') {
        setError(
          'This domain is not authorized in your Firebase project. Add the current hostname in Firebase Console → Authentication → Settings → Authorized domains.'
        );
      } else if (code === 'auth/popup-blocked') {
        setError('Sign-in popup was blocked by your browser. Allow popups and try again.');
      } else {
        setError('Could not complete Google sign-in. Please check your Firebase Auth settings.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleAdminSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessNote('');

    let endpoint = '/api/admin/login';
    let payload: Record<string, string> = { email: email.trim(), password };

    if (tab === 'signup') {
      endpoint = '/api/admin/signup';
      payload = {
        name: name.trim(),
        email: email.trim(),
        password,
        inviteCode: inviteCode.trim(),
      };
    } else if (tab === 'bootstrap') {
      endpoint = '/api/admin/bootstrap';
      payload = {
        name: name.trim(),
        email: email.trim(),
        password,
      };
    }

    setSubmitting(true);
    const { ok, data } = await apiFetch<{ user: AuthUser; sessionToken?: string }>(endpoint, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    setSubmitting(false);

    if (!ok) {
      setError(data.error || 'Admin authentication failed.');
      return;
    }

    const token = data.sessionToken ?? null;
    onAdminAuthChange(data.user, token);
    setPassword('');
    setInviteCode('');
    onClose();
  };

  const handleGoogleAdminSignIn = async () => {
    setError('');
    setSuccessNote('');
    setSubmitting(true);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const idToken = await result.user.getIdToken();
      const { ok, data } = await apiFetch<{ user: AuthUser; sessionToken?: string }>(
        '/api/admin/firebase-login',
        {
          method: 'POST',
          body: JSON.stringify({ idToken }),
        }
      );

      if (!ok) {
        setError(data.error || 'Google admin verification failed.');
        return;
      }

      onAdminAuthChange(data.user, data.sessionToken ?? null);
      onClose();
    } catch (err) {
      const code =
        typeof err === 'object' && err !== null && 'code' in err
          ? String((err as { code?: unknown }).code)
          : '';
      if (code === 'auth/popup-closed-by-user') {
        setError('Google sign-in popup was closed before completing sign-in.');
      } else if (code === 'auth/operation-not-allowed') {
        setError(
          'Google Sign-In is not enabled yet in Firebase Console → Authentication → Sign-in method.'
        );
      } else if (code === 'auth/unauthorized-domain') {
        setError(
          'Add this domain in Firebase Console → Authentication → Settings → Authorized domains.'
        );
      } else if (code === 'auth/popup-blocked') {
        setError('Sign-in popup was blocked by your browser. Please allow popups and try again.');
      } else {
        setError('Could not complete Google admin sign-in. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleUserLogout = async () => {
    await signOut(auth).catch(() => {});
    await apiFetch('/api/user/logout', { method: 'POST' }, userToken);
    onUserAuthChange(null, null);
    setSuccessNote('');
  };

  const handleAdminLogout = async () => {
    await apiFetch('/api/admin/logout', { method: 'POST' }, adminToken);
    onAdminAuthChange(null, null);
    setDashboard(null);
    setSuccessNote('');
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className={`w-full ${
          isAdminPortal && currentAdmin ? 'max-w-3xl' : 'max-w-md'
        } max-h-[90vh] overflow-y-auto bg-white text-[#111111] rounded-xl shadow-2xl border border-neutral-200`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Charcoal Header */}
        <div className="bg-[#111111] text-white px-6 py-5 flex items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs text-[#F5A3A6] font-medium">
              {isAdminPortal ? (
                <Shield className="w-3.5 h-3.5" />
              ) : (
                <User className="w-3.5 h-3.5" />
              )}
              <span>
                {isAdminPortal ? 'Suryajeet Logistics Admin Portal' : 'Suryajeet Logistics Customer Portal'}
              </span>
            </div>
            <h2 id="auth-modal-title" className="font-display text-xl font-bold text-white">
              {isAdminPortal
                ? currentAdmin
                  ? 'Admin Security & Account Dashboard'
                  : 'Admin Access'
                : currentUser
                  ? 'Customer Account'
                  : 'User Sign In'}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close authentication modal"
            className="w-9 h-9 rounded-md inline-flex items-center justify-center text-neutral-400 hover:text-white hover:bg-white/10 transition-colors shrink-0 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6">
          {/* USER PORTAL */}
          {!isAdminPortal && currentUser && (
            <div className="space-y-5">
              {successNote && (
                <div className="p-3 bg-[#F7F7F7] border border-neutral-200 rounded-md flex items-center gap-2 text-xs text-[#111111]">
                  <Check className="w-4 h-4 text-[#E31E24] shrink-0" />
                  <span>{successNote}</span>
                </div>
              )}

              <div className="p-4 bg-[#F7F7F7] border border-neutral-200 rounded-lg space-y-2 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-neutral-500 text-xs">Signed in as</span>
                  <span className="font-mono text-xs uppercase text-[#E31E24] font-semibold">
                    {currentUser.role}
                  </span>
                </div>
                <div className="font-display text-lg font-bold text-[#111111]">
                  {currentUser.name}
                </div>
                <div className="text-xs text-neutral-600">{currentUser.email}</div>
              </div>

              <p className="text-xs text-neutral-600 leading-relaxed">
                Your session is authenticated with a signed HTTP-only cookie. You can track
                shipments, calculate parcel rates, and schedule pickups directly from the homepage.
              </p>

              <div className="flex items-center justify-end gap-3 pt-2 border-t border-neutral-200">
                <button
                  type="button"
                  onClick={handleUserLogout}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-[#111111] bg-white border border-neutral-300 hover:border-[#111111] rounded-md transition-colors cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="px-5 py-2.5 text-xs font-semibold text-white bg-[#111111] hover:bg-neutral-800 rounded-md transition-colors cursor-pointer"
                >
                  Continue
                </button>
              </div>
            </div>
          )}

          {!isAdminPortal && !currentUser && (
            <div className="space-y-5">
              <div className="grid grid-cols-2 border border-neutral-200 rounded-lg p-1 bg-[#F7F7F7]">
                <button
                  type="button"
                  onClick={() => {
                    setTab('login');
                    setError('');
                  }}
                  className={`py-2 text-xs font-display font-bold rounded-md transition-colors cursor-pointer ${
                    tab === 'login'
                      ? 'bg-white text-[#111111] shadow-sm'
                      : 'text-neutral-600 hover:text-[#111111]'
                  }`}
                >
                  User Login
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTab('signup');
                    setError('');
                  }}
                  className={`py-2 text-xs font-display font-bold rounded-md transition-colors cursor-pointer ${
                    tab === 'signup'
                      ? 'bg-white text-[#111111] shadow-sm'
                      : 'text-neutral-600 hover:text-[#111111]'
                  }`}
                >
                  Create Account
                </button>
              </div>

              <form onSubmit={handleUserSubmit} className="space-y-4" noValidate>
                {tab === 'signup' && (
                  <div>
                    <label className="block text-xs font-semibold text-[#111111] mb-1">
                      Full Name
                    </label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Rohan Verma"
                      className="w-full h-11 px-3.5 rounded-md border border-neutral-300 text-sm focus:outline-none focus:border-[#E31E24]"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-[#111111] mb-1">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full h-11 pl-10 pr-3.5 rounded-md border border-neutral-300 text-sm focus:outline-none focus:border-[#E31E24]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#111111] mb-1">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder={tab === 'signup' ? 'Minimum 8 characters' : 'Enter your password'}
                      className="w-full h-11 pl-10 pr-3.5 rounded-md border border-neutral-300 text-sm focus:outline-none focus:border-[#E31E24]"
                    />
                  </div>
                </div>

                {error && (
                  <p className="flex items-start gap-2 text-xs font-medium text-[#E31E24]">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{error}</span>
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full h-11 bg-[#E31E24] hover:bg-[#C4161C] disabled:opacity-60 text-white font-display font-bold text-sm rounded-md transition-colors cursor-pointer"
                >
                  {submitting
                    ? 'Please wait...'
                    : tab === 'signup'
                      ? 'Create User Account'
                      : 'Sign In'}
                </button>
              </form>

              <div className="relative flex items-center py-1">
                <div className="flex-grow border-t border-neutral-200" />
                <span className="px-3 text-[11px] font-medium text-neutral-400">or</span>
                <div className="flex-grow border-t border-neutral-200" />
              </div>

              <button
                type="button"
                disabled={submitting}
                onClick={handleGoogleUserSignIn}
                className="w-full h-11 bg-white hover:bg-neutral-50 disabled:opacity-60 text-[#111111] border border-neutral-300 font-display font-bold text-sm rounded-md inline-flex items-center justify-center gap-2.5 transition-colors cursor-pointer"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z"
                  />
                </svg>
                <span>Continue with Google (Firebase)</span>
              </button>
            </div>
          )}

          {/* ADMIN PORTAL — AUTHENTICATED DASHBOARD */}
          {isAdminPortal && currentAdmin && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-neutral-200">
                <div>
                  <div className="text-sm font-display font-bold text-[#111111]">
                    {currentAdmin.name}{' '}
                    <span className="font-mono text-xs font-medium text-[#E31E24]">
                      ({currentAdmin.role})
                    </span>
                  </div>
                  <div className="text-xs text-neutral-500">
                    {currentAdmin.email} · Verified by /api/admin middleware ·{' '}
                    {dashboard?.storageMode === 'mongodb'
                      ? 'MongoDB Connected'
                      : 'Preview Memory Store'}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => loadAdminDashboard()}
                    disabled={loadingDashboard}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#111111] bg-[#F7F7F7] hover:bg-neutral-200 border border-neutral-200 rounded-md transition-colors cursor-pointer"
                  >
                    <RefreshCw
                      className={`w-3.5 h-3.5 ${loadingDashboard ? 'animate-spin' : ''}`}
                    />
                    <span>Refresh</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleAdminLogout}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-[#111111] hover:bg-neutral-800 rounded-md transition-colors cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>

              {error && (
                <p className="flex items-start gap-2 text-xs font-medium text-[#E31E24]">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </p>
              )}

              {dashboard && (
                <>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="p-3.5 bg-[#F7F7F7] border border-neutral-200 rounded-lg">
                      <div className="text-xs text-neutral-500">Total Accounts</div>
                      <div className="mt-1 font-display text-2xl font-extrabold text-[#111111] tabular-nums">
                        {dashboard.stats.totalAccounts}
                      </div>
                    </div>
                    <div className="p-3.5 bg-[#F7F7F7] border border-neutral-200 rounded-lg">
                      <div className="text-xs text-neutral-500">Admin Accounts</div>
                      <div className="mt-1 font-display text-2xl font-extrabold text-[#E31E24] tabular-nums">
                        {dashboard.stats.adminAccounts}
                      </div>
                    </div>
                    <div className="p-3.5 bg-[#F7F7F7] border border-neutral-200 rounded-lg">
                      <div className="text-xs text-neutral-500">Standard Users</div>
                      <div className="mt-1 font-display text-2xl font-extrabold text-[#111111] tabular-nums">
                        {dashboard.stats.standardUsers}
                      </div>
                    </div>
                    <div className="p-3.5 bg-[#F7F7F7] border border-neutral-200 rounded-lg">
                      <div className="text-xs text-neutral-500">Failed Logins</div>
                      <div className="mt-1 font-display text-2xl font-extrabold text-[#111111] tabular-nums">
                        {dashboard.stats.recordedFailedAttempts}
                      </div>
                    </div>
                  </div>

                  <div>
                    <h3 className="font-display text-sm font-bold text-[#111111] mb-2.5">
                      Registered Users & Admins
                    </h3>
                    <div className="border border-neutral-200 rounded-lg overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-[#F7F7F7] border-b border-neutral-200 text-neutral-600">
                          <tr>
                            <th className="py-2.5 px-3 font-semibold">Name</th>
                            <th className="py-2.5 px-3 font-semibold">Email</th>
                            <th className="py-2.5 px-3 font-semibold">Role</th>
                            <th className="py-2.5 px-3 font-semibold text-right">
                              Failed Attempts
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-neutral-200">
                          {dashboard.accounts.map((acc) => (
                            <tr key={acc.id} className="bg-white">
                              <td className="py-2.5 px-3 font-medium text-[#111111]">
                                {acc.name}
                              </td>
                              <td className="py-2.5 px-3 text-neutral-600 font-mono">
                                {acc.email}
                              </td>
                              <td className="py-2.5 px-3 font-mono font-semibold text-[#111111]">
                                {acc.role}
                              </td>
                              <td className="py-2.5 px-3 text-right font-mono tabular-nums text-neutral-700">
                                {acc.failedLoginAttempts}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          {/* ADMIN PORTAL — LOGIN / SIGNUP / FIRST-RUN SETUP */}
          {isAdminPortal && !currentAdmin && (
            <div className="space-y-5">
              <div
                className={`grid ${
                  authStatus?.canBootstrapFirstAdmin ? 'grid-cols-3' : 'grid-cols-2'
                } border border-neutral-200 rounded-lg p-1 bg-[#F7F7F7] gap-1`}
              >
                <button
                  type="button"
                  onClick={() => {
                    setTab('login');
                    setError('');
                  }}
                  className={`py-2 px-2 text-xs font-display font-bold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    tab === 'login'
                      ? 'bg-white text-[#111111] shadow-sm'
                      : 'text-neutral-600 hover:text-[#111111]'
                  }`}
                >
                  Admin Login
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTab('signup');
                    setError('');
                  }}
                  className={`py-2 px-2 text-xs font-display font-bold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    tab === 'signup'
                      ? 'bg-white text-[#111111] shadow-sm'
                      : 'text-neutral-600 hover:text-[#111111]'
                  }`}
                >
                  Admin Signup
                </button>
                {authStatus?.canBootstrapFirstAdmin && (
                  <button
                    type="button"
                    onClick={() => {
                      setTab('bootstrap');
                      setError('');
                    }}
                    className={`py-2 px-2 text-xs font-display font-bold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                      tab === 'bootstrap'
                        ? 'bg-white text-[#E31E24] shadow-sm'
                        : 'text-neutral-600 hover:text-[#111111]'
                    }`}
                  >
                    First Setup
                  </button>
                )}
              </div>

              {tab === 'bootstrap' && (
                <p className="p-3 bg-[#F7F7F7] border border-neutral-200 rounded-md text-xs text-neutral-700 leading-relaxed">
                  No admin exists yet and <span className="font-mono">ADMIN_INVITE_CODE</span> is
                  not configured. Claim the initial superadmin account below — this one-time route
                  locks automatically once claimed.
                </p>
              )}

              {authStatus && !authStatus.hasAdmin && tab === 'signup' && authStatus.inviteCodeConfigured && (
                <p className="p-3 bg-[#F7F7F7] border border-neutral-200 rounded-md text-xs text-neutral-700 leading-relaxed">
                  {authStatus.storageMode === 'memory'
                    ? 'No admin account is registered in the current preview session yet. Create your admin account below with your Admin Invite Code, or use Google Admin Sign-In.'
                    : 'No admin account exists yet. Create your first admin account below with your Admin Invite Code, or use Google Admin Sign-In.'}
                </p>
              )}

              {tab === 'signup' && authStatus && !authStatus.inviteCodeConfigured && (
                <p className="p-3 bg-[#F7F7F7] border border-neutral-200 rounded-md text-xs text-neutral-700 leading-relaxed">
                  Configure <span className="font-mono">ADMIN_INVITE_CODE</span> in server Secrets
                  to authorize invite-code admin signups
                  {authStatus.canBootstrapFirstAdmin
                    ? ', or use the First Setup tab to claim the initial admin.'
                    : '.'}
                </p>
              )}

              <form onSubmit={handleAdminSubmit} className="space-y-4" noValidate>
                {(tab === 'signup' || tab === 'bootstrap') && (
                  <div>
                    <label className="block text-xs font-semibold text-[#111111] mb-1">
                      Admin Full Name
                    </label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Suryajeet Operations Admin"
                      className="w-full h-11 px-3.5 rounded-md border border-neutral-300 text-sm focus:outline-none focus:border-[#E31E24]"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-[#111111] mb-1">
                    Admin Email
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="admin@suryajeetlogistics.com"
                      className="w-full h-11 pl-10 pr-3.5 rounded-md border border-neutral-300 text-sm focus:outline-none focus:border-[#E31E24]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#111111] mb-1">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder={tab === 'login' ? 'Enter admin password' : 'Minimum 8 characters'}
                      className="w-full h-11 pl-10 pr-3.5 rounded-md border border-neutral-300 text-sm focus:outline-none focus:border-[#E31E24]"
                    />
                  </div>
                </div>

                {tab === 'signup' && (
                  <div>
                    <label className="block text-xs font-semibold text-[#111111] mb-1">
                      Admin Invite Code
                    </label>
                    <div className="relative">
                      <KeyRound className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="password"
                        value={inviteCode}
                        onChange={(e) => setInviteCode(e.target.value)}
                        placeholder="Enter server ADMIN_INVITE_CODE"
                        className="w-full h-11 pl-10 pr-3.5 rounded-md border border-neutral-300 font-mono text-sm focus:outline-none focus:border-[#E31E24]"
                      />
                    </div>
                  </div>
                )}

                {error && (
                  <p className="flex items-start gap-2 text-xs font-medium text-[#E31E24]">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{error}</span>
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full h-11 bg-[#E31E24] hover:bg-[#C4161C] disabled:opacity-60 text-white font-display font-bold text-sm rounded-md transition-colors cursor-pointer"
                >
                  {submitting
                    ? 'Verifying...'
                    : tab === 'login'
                      ? 'Sign In to Admin Dashboard'
                      : tab === 'bootstrap'
                        ? 'Claim Initial Admin Account'
                        : 'Create Admin Account'}
                </button>

                <p className="text-[11px] text-neutral-500 leading-relaxed">
                  Protected by IP brute-force lockout (5 failed attempts / 15 min) and HTTP-only
                  Secure JWT cookies.
                </p>
              </form>

              <div className="relative flex items-center py-0.5">
                <div className="flex-grow border-t border-neutral-200" />
                <span className="px-3 text-[11px] font-medium text-neutral-400">or</span>
                <div className="flex-grow border-t border-neutral-200" />
              </div>

              <button
                type="button"
                disabled={submitting}
                onClick={handleGoogleAdminSignIn}
                className="w-full h-11 bg-white hover:bg-neutral-50 disabled:opacity-60 text-[#111111] border border-neutral-300 font-display font-bold text-sm rounded-md inline-flex items-center justify-center gap-2.5 transition-colors cursor-pointer"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z"
                  />
                </svg>
                <span>Sign In with Google (Admin)</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
