import React, { useEffect, useState } from 'react';
import {
  User,
  createUserWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from 'firebase/auth';
import {
  CheckCircle2,
  Cloud,
  CloudUpload,
  FolderDown,
  Lock,
  LogIn,
  LogOut,
  Mail,
  RefreshCw,
  ShieldCheck,
  Trash2,
  User as UserIcon,
  UserPlus,
  X,
} from 'lucide-react';
import { auth, firebaseProjectId, googleProvider } from '../firebase';
import { CompanyProfile, FinancialPeriod, PeerCompanyEntry } from '../types/financial';
import {
  CloudWorkspaceSummary,
  deleteCloudWorkspace,
  listUserWorkspaces,
  saveWorkspaceToCloud,
  upsertUserAccount,
} from '../utils/cloudWorkspace';

interface AuthModalProps {
  open: boolean;
  initialMode?: 'login' | 'signup';
  onClose: () => void;
  user: User | null;
  profile: CompanyProfile;
  periods: FinancialPeriod[];
  peers: PeerCompanyEntry[];
  onLoadCloudWorkspace: (ws: CloudWorkspaceSummary) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  open,
  initialMode = 'login',
  onClose,
  user,
  profile,
  periods,
  peers,
  onLoadCloudWorkspace,
}) => {
  const [mode, setMode] = useState<'login' | 'signup'>(initialMode);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);
  const [emailProviderNotice, setEmailProviderNotice] = useState(false);

  const [cloudWorkspaces, setCloudWorkspaces] = useState<CloudWorkspaceSummary[]>([]);
  const [loadingCloud, setLoadingCloud] = useState(false);
  const [workspaceNameInput, setWorkspaceNameInput] = useState('');

  useEffect(() => {
    setMode(initialMode);
    setErrorMsg(null);
    setInfoMsg(null);
    setEmailProviderNotice(false);
  }, [initialMode, open]);

  useEffect(() => {
    setWorkspaceNameInput(profile.name || 'active_workspace');
  }, [profile.name]);

  const fetchWorkspaces = async (activeUser: User) => {
    setLoadingCloud(true);
    try {
      const list = await listUserWorkspaces(activeUser);
      setCloudWorkspaces(list);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to fetch saved cloud workspaces.');
    } finally {
      setLoadingCloud(false);
    }
  };

  useEffect(() => {
    if (open && user && user.emailVerified) {
      void fetchWorkspaces(user);
    }
  }, [open, user]);

  if (!open) return null;

  const formatAuthError = (err: unknown): string => {
    const code = (err as { code?: string })?.code || '';
    switch (code) {
      case 'auth/operation-not-allowed':
        setEmailProviderNotice(true);
        return 'Email/Password sign-in is not enabled yet in Firebase Console. Use Google Sign-In below or enable Email/Password in Authentication settings.';
      case 'auth/email-already-in-use':
        return 'An account with this email already exists. Switch to Sign In instead.';
      case 'auth/invalid-credential':
      case 'auth/wrong-password':
      case 'auth/user-not-found':
        return 'Invalid email or password. Please check your credentials and try again.';
      case 'auth/weak-password':
        return 'Password should be at least 6 characters long.';
      case 'auth/invalid-email':
        return 'Please enter a valid email address.';
      case 'auth/popup-closed-by-user':
        return 'Google sign-in popup was closed before completion.';
      case 'auth/popup-blocked':
        return 'Sign-in popup was blocked by your browser. Allow popups for this site and retry.';
      default:
        return err instanceof Error ? err.message : 'Authentication failed. Please try again.';
    }
  };

  const handleGoogleAuth = async () => {
    setBusy(true);
    setErrorMsg(null);
    setInfoMsg(null);
    setEmailProviderNotice(false);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      await upsertUserAccount(cred.user, 'google');
      setInfoMsg(`Signed in cleanly as ${cred.user.email}.`);
      if (cred.user.emailVerified) {
        await fetchWorkspaces(cred.user);
      }
    } catch (err) {
      setErrorMsg(formatAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErrorMsg(null);
    setInfoMsg(null);
    setEmailProviderNotice(false);

    try {
      if (mode === 'signup') {
        const cleanName = fullName.trim();
        if (!cleanName) {
          setErrorMsg('Please enter your full name to create an account.');
          setBusy(false);
          return;
        }
        const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
        await updateProfile(cred.user, { displayName: cleanName });
        await sendEmailVerification(cred.user);
        setInfoMsg(
          `Account created! We sent a verification email to ${cred.user.email}. Verify your email to enable cloud workspace sync.`
        );
      } else {
        const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
        if (cred.user.emailVerified) {
          await upsertUserAccount(cred.user, 'password');
          await fetchWorkspaces(cred.user);
        }
        setInfoMsg(`Welcome back, ${cred.user.displayName || cred.user.email}.`);
      }
    } catch (err) {
      setErrorMsg(formatAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  const handlePasswordReset = async () => {
    if (!email.trim()) {
      setErrorMsg('Enter your account email above first to receive a password reset link.');
      return;
    }
    setBusy(true);
    setErrorMsg(null);
    setInfoMsg(null);
    try {
      await sendPasswordResetEmail(auth, email.trim());
      setInfoMsg(`Password reset email sent to ${email.trim()}. Check your inbox.`);
    } catch (err) {
      setErrorMsg(formatAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleResendVerification = async () => {
    if (!user) return;
    setBusy(true);
    setErrorMsg(null);
    setInfoMsg(null);
    try {
      await sendEmailVerification(user);
      setInfoMsg(`Verification link re-sent to ${user.email}.`);
    } catch (err) {
      setErrorMsg(formatAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleRefreshVerification = async () => {
    if (!user) return;
    setBusy(true);
    setErrorMsg(null);
    setInfoMsg(null);
    try {
      await user.reload();
      if (auth.currentUser?.emailVerified) {
        await upsertUserAccount(auth.currentUser, 'password');
        await fetchWorkspaces(auth.currentUser);
        setInfoMsg('Email verified! Cloud workspace sync is now active.');
      } else {
        setInfoMsg('Email is still unverified. Click the link in your inbox, then press Refresh.');
      }
    } catch (err) {
      setErrorMsg(formatAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleSaveCloud = async () => {
    if (!user) return;
    setBusy(true);
    setErrorMsg(null);
    setInfoMsg(null);
    try {
      await upsertUserAccount(user, user.providerData[0]?.providerId === 'google.com' ? 'google' : 'password');
      const idSlug = workspaceNameInput.trim() || profile.name || 'active_workspace';
      await saveWorkspaceToCloud(user, profile, periods, peers, idSlug);
      await fetchWorkspaces(user);
      setInfoMsg(`Saved "${profile.name}" to your private Corp Sight cloud storage.`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to save workspace.');
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteCloud = async (id: string) => {
    if (!user) return;
    setBusy(true);
    setErrorMsg(null);
    try {
      await deleteCloudWorkspace(user, id);
      setCloudWorkspaces((prev) => prev.filter((w) => w.id !== id));
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to remove saved workspace.');
    } finally {
      setBusy(false);
    }
  };

  const handleSignOut = async () => {
    setBusy(true);
    setErrorMsg(null);
    setInfoMsg(null);
    try {
      await signOut(auth);
      setCloudWorkspaces([]);
      setInfoMsg('Signed out safely. Local workspace data remains intact.');
    } catch (err) {
      setErrorMsg(formatAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/65 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      <div className="w-full max-w-lg rounded-2xl border border-sky-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl overflow-hidden max-h-[92dvh] sm:max-h-[90vh] flex flex-col">
        {/* Top Gloss Accent Bar */}
        <div
          aria-hidden="true"
          className="h-[3px] w-full bg-gradient-to-r from-sky-500 via-blue-600 to-indigo-600 shrink-0"
        />

        <div className="px-4 sm:px-6 py-3.5 sm:py-4 border-b border-sky-100 dark:border-slate-800 flex items-center justify-between gap-2 bg-gradient-to-r from-white via-sky-50/60 to-indigo-50/60 dark:from-slate-900 dark:to-slate-950 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-sky-500 via-blue-600 to-indigo-600 text-white flex items-center justify-center shadow-sm shrink-0">
              {user ? <ShieldCheck className="w-4 h-4" /> : <LogIn className="w-4 h-4" />}
            </div>
            <div className="min-w-0">
              <h2 id="auth-modal-title" className="text-sm font-bold text-slate-900 dark:text-white truncate">
                {user ? 'Corp Sight Account & Cloud Sync' : 'Sign In or Create Account'}
              </h2>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                {user
                  ? 'Manage your authenticated profile and saved datasets'
                  : 'Sync corporate financial workspaces securely across sessions'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close account modal"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 sm:p-6 overflow-y-auto space-y-4 sm:space-y-5 text-xs">
          {errorMsg && (
            <div className="px-3.5 py-2.5 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-rose-800 dark:text-rose-200 leading-relaxed">
              {errorMsg}
            </div>
          )}

          {infoMsg && (
            <div className="px-3.5 py-2.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 text-emerald-800 dark:text-emerald-200 leading-relaxed">
              {infoMsg}
            </div>
          )}

          {emailProviderNotice && (
            <div className="px-4 py-3 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/70 text-amber-900 dark:text-amber-200 space-y-1.5">
              <div className="font-bold">How to Enable Email &amp; Password Sign-In</div>
              <ol className="list-decimal pl-4 space-y-1 text-[11px] leading-relaxed">
                <li>
                  Open Firebase Console Authentication Providers for project{' '}
                  <span className="font-mono font-semibold">{firebaseProjectId}</span>.
                </li>
                <li>Select <strong>Email/Password</strong> under Sign-in providers and toggle <strong>Enable</strong>.</li>
                <li>Save changes, or use <strong>Continue with Google</strong> below right now.</li>
              </ol>
            </div>
          )}

          {user ? (
            <div className="space-y-5">
              {/* Authenticated User Profile Summary */}
              <div className="rounded-xl border border-sky-200/80 dark:border-slate-800 bg-sky-50/50 dark:bg-slate-950 p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-sky-600 to-indigo-600 text-white font-bold flex items-center justify-center shrink-0">
                    {(user.displayName || user.email || 'U').charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <div className="font-bold text-slate-900 dark:text-white truncate">
                      {user.displayName || 'Corp Sight Analyst'}
                    </div>
                    <div className="text-[11px] text-slate-600 dark:text-slate-400 truncate">
                      {user.email}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleSignOut}
                  disabled={busy}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 font-semibold cursor-pointer disabled:opacity-50"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out</span>
                </button>
              </div>

              {!user.emailVerified ? (
                <div className="rounded-xl border border-amber-200 dark:border-amber-900 bg-amber-50/70 dark:bg-amber-950/30 p-4 space-y-3">
                  <div className="font-bold text-amber-900 dark:text-amber-200">
                    Email Verification Required for Cloud Sync
                  </div>
                  <p className="text-[11px] text-amber-800 dark:text-amber-300 leading-relaxed">
                    You can keep analyzing datasets locally right now. Confirm the verification email sent
                    to <span className="font-semibold">{user.email}</span> to unlock encrypted cloud workspace saving.
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={handleResendVerification}
                      disabled={busy}
                      className="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-white font-semibold cursor-pointer"
                    >
                      Resend Verification Email
                    </button>
                    <button
                      type="button"
                      onClick={handleRefreshVerification}
                      disabled={busy}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-amber-300 dark:border-amber-800 bg-white dark:bg-slate-900 text-amber-900 dark:text-amber-200 font-semibold cursor-pointer"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>I&apos;ve Verified — Refresh</span>
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  {/* Save Current Workspace */}
                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-3">
                    <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white">
                      <Cloud className="w-4 h-4 text-blue-600 dark:text-sky-400" />
                      <span>Save Active Dataset to Cloud</span>
                    </div>
                    <div className="flex flex-col sm:flex-row gap-2">
                      <input
                        type="text"
                        value={workspaceNameInput}
                        onChange={(e) => setWorkspaceNameInput(e.target.value)}
                        placeholder="Workspace ID or Label"
                        aria-label="Cloud workspace name"
                        className="flex-1 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                      />
                      <button
                        type="button"
                        onClick={handleSaveCloud}
                        disabled={busy}
                        className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-gradient-to-r from-sky-600 via-blue-600 to-indigo-600 text-white font-semibold shadow-xs cursor-pointer disabled:opacity-50"
                      >
                        <CloudUpload className="w-3.5 h-3.5" />
                        <span>{busy ? 'Saving...' : 'Save Now'}</span>
                      </button>
                    </div>
                  </div>

                  {/* Saved Cloud Workspaces List */}
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between font-bold text-slate-800 dark:text-slate-200">
                      <span>Saved Cloud Workspaces ({cloudWorkspaces.length})</span>
                      <button
                        type="button"
                        onClick={() => void fetchWorkspaces(user)}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-600 dark:text-sky-400 hover:underline cursor-pointer"
                      >
                        <RefreshCw className="w-3 h-3" />
                        <span>Refresh</span>
                      </button>
                    </div>

                    {loadingCloud ? (
                      <div className="py-4 text-center text-slate-500">Loading saved datasets...</div>
                    ) : cloudWorkspaces.length === 0 ? (
                      <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-4 text-center text-slate-500 dark:text-slate-400">
                        No cloud workspaces saved yet. Click &ldquo;Save Now&rdquo; above to back up {profile.name}.
                      </div>
                    ) : (
                      <div className="space-y-2 max-h-48 overflow-y-auto">
                        {cloudWorkspaces.map((ws) => (
                          <div
                            key={ws.id}
                            className="flex items-center justify-between gap-3 p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950"
                          >
                            <div className="min-w-0">
                              <div className="font-bold text-slate-900 dark:text-white truncate">
                                {ws.companyName}
                              </div>
                              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                                {ws.currency} · {ws.periodsCount} periods · Updated {ws.updatedAtLabel}
                              </div>
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                type="button"
                                onClick={() => {
                                  onLoadCloudWorkspace(ws);
                                  onClose();
                                }}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-semibold cursor-pointer"
                              >
                                <FolderDown className="w-3.5 h-3.5" />
                                <span>Load</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => void handleDeleteCloud(ws.id)}
                                aria-label={`Delete ${ws.companyName}`}
                                className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {/* Login / Sign Up Switcher */}
              <div
                className="grid grid-cols-2 p-1 rounded-xl bg-sky-100/80 dark:bg-slate-800 border border-sky-200/80 dark:border-slate-700"
                role="tablist"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'login'}
                  onClick={() => {
                    setMode('login');
                    setErrorMsg(null);
                  }}
                  className={`flex items-center justify-center gap-1.5 py-2 rounded-lg font-semibold transition-all cursor-pointer ${
                    mode === 'login'
                      ? 'bg-gradient-to-r from-sky-600 via-blue-600 to-indigo-600 text-white shadow-xs'
                      : 'text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>Log In</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'signup'}
                  onClick={() => {
                    setMode('signup');
                    setErrorMsg(null);
                  }}
                  className={`flex items-center justify-center gap-1.5 py-2 rounded-lg font-semibold transition-all cursor-pointer ${
                    mode === 'signup'
                      ? 'bg-gradient-to-r from-sky-600 via-blue-600 to-indigo-600 text-white shadow-xs'
                      : 'text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>Sign Up</span>
                </button>
              </div>

              {/* Google One-Click Sign-In */}
              <button
                type="button"
                onClick={handleGoogleAuth}
                disabled={busy}
                className="w-full flex items-center justify-center gap-2.5 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 font-semibold text-slate-800 dark:text-white shadow-xs transition-colors cursor-pointer disabled:opacity-50"
              >
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                  />
                </svg>
                <span>
                  {mode === 'signup' ? 'Sign Up with Google' : 'Continue with Google'}
                </span>
              </button>

              <div className="relative flex items-center py-1">
                <div className="flex-grow border-t border-slate-200 dark:border-slate-800" />
                <span className="px-3 text-[11px] font-medium text-slate-400">
                  or with email &amp; password
                </span>
                <div className="flex-grow border-t border-slate-200 dark:border-slate-800" />
              </div>

              {/* Email & Password Form */}
              <form onSubmit={handleEmailSubmit} className="space-y-3">
                {mode === 'signup' && (
                  <div className="space-y-1">
                    <label className="block font-semibold text-slate-700 dark:text-slate-200">
                      Full Name
                    </label>
                    <div className="relative">
                      <UserIcon className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Nafis Iqbal Akil"
                        className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                      />
                    </div>
                  </div>
                )}

                <div className="space-y-1">
                  <label className="block font-semibold text-slate-700 dark:text-slate-200">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="analyst@company.com"
                      className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <label className="block font-semibold text-slate-700 dark:text-slate-200">
                      Password
                    </label>
                    {mode === 'login' && (
                      <button
                        type="button"
                        onClick={handlePasswordReset}
                        className="text-[11px] font-semibold text-blue-600 dark:text-sky-400 hover:underline cursor-pointer"
                      >
                        Forgot password?
                      </button>
                    )}
                  </div>
                  <div className="relative">
                    <Lock className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Minimum 6 characters"
                      className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={busy}
                  className="w-full py-2.5 rounded-xl bg-gradient-to-r from-sky-600 via-blue-600 to-indigo-600 hover:from-sky-500 hover:via-blue-500 hover:to-indigo-500 text-white font-semibold shadow-sm shadow-blue-600/25 cursor-pointer disabled:opacity-50"
                >
                  {busy
                    ? 'Please wait...'
                    : mode === 'signup'
                    ? 'Create Corp Sight Account'
                    : 'Sign In to Corp Sight'}
                </button>
              </form>

              <div className="flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400 pt-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span>
                  Your financial models remain private and isolated strictly to your authenticated user ID.
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
