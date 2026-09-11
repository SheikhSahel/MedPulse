'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { sendPasswordResetEmail } from 'firebase/auth';
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  Loader2,
  AlertCircle,
  Stethoscope,
  UserCog,
  HeartPulse,
  CheckCircle,
  ArrowLeft,
  Sun,
  Moon,
} from 'lucide-react';
import { useAuth } from '@/providers/AuthProvider';
import { auth as getAuth } from '@/lib/firebase';
import { useAppStore } from '@/store/appStore';
import { useI18n } from '@/lib/i18n';
import type { UserRole } from '@/types';

export default function LoginPage() {
  const router = useRouter();
  const { signIn, signUp } = useAuth();
  const { t } = useI18n();
  const { isDarkMode, toggleDarkMode } = useAppStore();

  const [mode, setMode] = useState<'signin' | 'signup' | 'reset'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [role, setRole] = useState<UserRole>('admin');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [resetSent, setResetSent] = useState(false);

  const roleOptions: { role: UserRole; label: string; icon: typeof Stethoscope; desc: string }[] = [
    { role: 'admin', label: t.administrator, icon: UserCog, desc: t.adminDesc },
    { role: 'doctor', label: t.doctorRole, icon: Stethoscope, desc: t.doctorRoleDesc },
    { role: 'patient', label: t.patientRole, icon: HeartPulse, desc: t.patientRoleDesc },
  ];

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (mode === 'signin') {
        await signIn(email, password);
      } else if (mode === 'signup') {
        if (!fullName.trim()) {
          setError('Full name is required.');
          setLoading(false);
          return;
        }
        await signUp(email, password, fullName, role);
      }
      router.push(`/${mode === 'signup' ? role : 'admin'}`);
    } catch (err: any) {
      const code = err?.code || '';
      if (code === 'auth/user-not-found') setError(t.noAccountFound);
      else if (code === 'auth/wrong-password') setError(t.incorrectPassword);
      else if (code === 'auth/email-already-in-use') setError(t.emailInUse);
      else if (code === 'auth/weak-password') setError(t.weakPassword);
      else if (code === 'auth/invalid-email') setError(t.invalidEmail);
      else if (code === 'auth/invalid-credential') setError(t.invalidCredential);
      else if (code === 'auth/too-many-requests') setError(t.tooManyRequests);
      else setError(err?.message || t.somethingWrong);
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const authInstance = getAuth();
      if (!authInstance) throw new Error('Firebase not configured');
      await sendPasswordResetEmail(authInstance, email);
      setResetSent(true);
    } catch (err: any) {
      const code = err?.code || '';
      if (code === 'auth/user-not-found') setError(t.noAccountFound);
      else if (code === 'auth/invalid-email') setError(t.invalidEmail);
      else setError(err?.message || t.failedToSendReset);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-linear-to-br from-slate-50 via-blue-50/30 to-emerald-50/20 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 medpulse-bg px-4">
      {/* Dark mode toggle */}
      <button
        onClick={toggleDarkMode}
        className="fixed top-4 right-4 z-50 p-2.5 rounded-xl bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm border border-slate-200/50 dark:border-slate-700/50 shadow-lg hover:shadow-xl transition-all hover:scale-105"
        aria-label="Toggle theme"
      >
        {isDarkMode ? (
          <Moon className="w-5 h-5 text-blue-400" />
        ) : (
          <Sun className="w-5 h-5 text-amber-500" />
        )}
      </button>

      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className="w-full max-w-md"
      >
        {/* Logo / Brand */}
        <div className="text-center mb-8">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
            className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-blue-600 shadow-xl shadow-blue-600/30 mb-4"
          >
            <span className="text-2xl font-bold text-white">MP</span>
          </motion.div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
            MedPulse
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            {t.smartHospitalDashboard}
          </p>
        </div>

        {/* Card */}
        <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl rounded-2xl shadow-xl border border-slate-200/50 dark:border-slate-700/50 p-8">
          {/* Reset Password Mode */}
          {mode === 'reset' ? (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3 }}
            >
              <button
                onClick={() => { setMode('signin'); setError(''); setResetSent(false); }}
                className="flex items-center gap-1 text-sm text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 mb-4 transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                {t.backToSignIn}
              </button>

              <h2 className="text-xl font-semibold text-slate-900 dark:text-white mb-1">
                {t.resetPasswordTitle}
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">
                {t.resetPasswordDesc}
              </p>

              {resetSent ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="text-center py-6"
                >
                  <div className="w-14 h-14 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center mx-auto mb-4">
                    <CheckCircle className="w-7 h-7 text-emerald-600 dark:text-emerald-400" />
                  </div>
                  <p className="text-sm font-medium text-slate-900 dark:text-white mb-1">
                    {t.checkYourEmail}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {t.resetEmailSent} <strong>{email}</strong>
                  </p>
                  <button
                    onClick={() => { setMode('signin'); setResetSent(false); }}
                    className="mt-4 text-sm text-blue-600 dark:text-blue-400 hover:underline"
                  >
                    {t.returnToSignIn}
                  </button>
                </motion.div>
              ) : (
                <form onSubmit={handleResetPassword} className="space-y-4">
                  <AnimatePresence>
                    {error && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="flex items-start gap-2 text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800/50 rounded-lg px-4 py-3"
                      >
                        <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                        <span>{error}</span>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <div>
                    <label className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5 block">
                      {t.email}
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@hospital.com"
                        className="w-full h-11 rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-900 pl-10 pr-4 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition"
                        required
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full h-11 rounded-lg bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-medium text-sm flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-blue-600/25"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        {t.sending}
                      </>
                    ) : (
                      t.sendResetLink
                    )}
                  </button>
                </form>
              )}
            </motion.div>
          ) : (
            <>
              {/* Mode Tabs */}
              <div className="flex bg-slate-100 dark:bg-slate-900 rounded-lg p-1 mb-6">
                {(['signin', 'signup'] as const).map((m) => (
                  <button
                    key={m}
                    onClick={() => { setMode(m); setError(''); }}
                    className={`flex-1 py-2.5 rounded-md text-sm font-medium transition-all ${
                      mode === m
                        ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                        : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'
                    }`}
                  >
                    {m === 'signin' ? t.signIn : t.createAccount}
                  </button>
                ))}
              </div>

              {/* Error */}
              <AnimatePresence>
                {error && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="mb-4 flex items-start gap-2 text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800/50 rounded-lg px-4 py-3"
                  >
                    <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                    <span>{error}</span>
                  </motion.div>
                )}
              </AnimatePresence>

              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Full Name (signup only) */}
                <AnimatePresence>
                  {mode === 'signup' && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                    >
                      <label className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5 block">
                        {t.fullName}
                      </label>
                      <input
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Dr. Sheikh Sahel"
                        className="w-full h-11 rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-900 px-4 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition"
                        required
                      />
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Email */}
                <div>
                  <label className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5 block">
                    {t.email}
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@hospital.com"
                      className="w-full h-11 rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-900 pl-10 pr-4 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition"
                      required
                    />
                  </div>
                </div>

                {/* Password */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                      Password
                    </label>
                    {mode === 'signin' && (
                      <button
                        type="button"
                        onClick={() => { setMode('reset'); setError(''); }}
                        className="text-xs text-blue-600 dark:text-blue-400 hover:underline"
                      >
                        {t.forgotPassword}
                      </button>
                    )}
                  </div>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full h-11 rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-900 pl-10 pr-11 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition"
                      required
                      minLength={6}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Role Selection (signup only) */}
                <AnimatePresence>
                  {mode === 'signup' && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                    >
                      <label className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-2 block">
                        {t.selectRole}
                      </label>
                      <div className="grid grid-cols-3 gap-2">
                        {roleOptions.map((opt) => {
                          const Icon = opt.icon;
                          return (
                            <button
                              key={opt.role}
                              type="button"
                              onClick={() => setRole(opt.role)}
                              className={`flex flex-col items-center gap-1.5 p-3 rounded-xl border-2 transition-all text-center ${
                                role === opt.role
                                  ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/30 shadow-sm'
                                  : 'border-slate-200 dark:border-slate-600 hover:border-slate-300 dark:hover:border-slate-500'
                              }`}
                            >
                              <Icon className={`w-5 h-5 ${role === opt.role ? 'text-blue-600 dark:text-blue-400' : 'text-slate-400'}`} />
                              <span className={`text-xs font-medium ${role === opt.role ? 'text-blue-700 dark:text-blue-300' : 'text-slate-600 dark:text-slate-400'}`}>
                                {opt.label}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Submit */}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full h-11 rounded-lg bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-medium text-sm flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-blue-600/25 mt-2"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      {mode === 'signin' ? t.signingIn : t.creatingAccount}
                    </>
                  ) : (
                    mode === 'signin' ? t.signIn : t.createAccount
                  )}
                </button>
              </form>

              {/* Footer */}
              <p className="text-xs text-slate-400 dark:text-slate-500 text-center mt-6">
                {mode === 'signin' ? (
                  <>
                    {t.dontHaveAccount}{' '}
                    <button onClick={() => { setMode('signup'); setError(''); }} className="text-blue-600 dark:text-blue-400 hover:underline">
                      {t.signUp}
                    </button>
                  </>
                ) : (
                  <>
                    {t.alreadyHaveAccount}{' '}
                    <button onClick={() => { setMode('signin'); setError(''); }} className="text-blue-600 dark:text-blue-400 hover:underline">
                      {t.signInLink}
                    </button>
                  </>
                )}
              </p>
            </>
          )}
        </div>

        {/* Demo hint */}
        <p className="text-center text-xs text-slate-400 dark:text-slate-500 mt-4">
          {t.demoHint}
        </p>
      </motion.div>
    </div>
  );
}
