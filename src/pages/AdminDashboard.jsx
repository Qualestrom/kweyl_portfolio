import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence, useAnimation, useReducedMotion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  ShieldCheck,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../supabase';
import { useMainframe } from '../context/MainframeContext';
import PortfolioSPA from '../components/PortfolioSPA';
import CryoSpotlightCard from '../components/common/CryoSpotlightCard';
import ThemeToggle from '../components/ThemeToggle';
import './AdminDashboard.css';

function AdminDashboard({ onMaintenanceChange }) {
  const { triggerReturnToPortfolio } = useMainframe();
  const prefersReducedMotion = useReducedMotion();
  const shakeControls = useAnimation();

  const [user, setUser] = useState(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [errorShakeKey, setErrorShakeKey] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isSupabaseConfigured && supabase) {
      supabase.auth.getSession().then(({ data: { session } }) => {
        setUser(session?.user || null);
        setLoading(false);
      });

      const {
        data: { subscription },
      } = supabase.auth.onAuthStateChange((_event, session) => {
        setUser(session?.user || null);
        setLoading(false);
      });

      return () => subscription.unsubscribe();
    }

    setLoading(false);
    return undefined;
  }, []);

  useEffect(() => {
    if (errorShakeKey > 0 && !prefersReducedMotion) {
      shakeControls.start({
        x: [0, -7, 7, -4, 4, 0],
        transition: { duration: 0.36, ease: [0.16, 1, 0.3, 1] },
      });
    }
  }, [errorShakeKey, prefersReducedMotion, shakeControls]);

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setError('');

    if (!isSupabaseConfigured || !supabase) {
      setError('Supabase authentication is not configured.');
      setErrorShakeKey((k) => k + 1);
      return;
    }

    setSubmitting(true);
    try {
      const { error: supError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (supError) {
        setError(supError.message || 'Authentication failed. Please verify credentials.');
        setErrorShakeKey((k) => k + 1);
      }
    } catch (err) {
      setError(err?.message || 'Supabase authentication failed.');
      setErrorShakeKey((k) => k + 1);
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogout = async () => {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut();
    }
    triggerReturnToPortfolio();
  };

  if (user) {
    return (
      <PortfolioSPA
        isAdmin={true}
        onLogout={handleLogout}
        onMaintenanceChange={onMaintenanceChange}
      />
    );
  }

  return (
    <div className="admin-viewport">
      <div className="admin-ambient-grid" aria-hidden="true" />

      {/* Top Utility Bar */}
      <header className="relative z-20 w-full max-w-5xl mx-auto flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={triggerReturnToPortfolio}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-white/80 dark:bg-slate-900/75 hover:bg-white dark:hover:bg-slate-800/90 border border-slate-200/90 dark:border-white/15 text-slate-700 dark:text-slate-200 text-xs sm:text-sm font-medium backdrop-blur-md shadow-sm transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-sky-500"
        >
          <ArrowLeft size={15} aria-hidden="true" />
          <span>Back to Portfolio</span>
        </button>

        <div className="flex items-center rounded-full bg-white/80 dark:bg-slate-900/75 border border-slate-200/90 dark:border-white/15 text-slate-700 dark:text-slate-200 backdrop-blur-md shadow-sm">
          <ThemeToggle />
        </div>
      </header>

      {/* Centered Content Area */}
      <main className="relative z-10 flex-1 flex items-center justify-center py-8">
        {loading ? (
          <motion.section
            aria-live="polite"
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: prefersReducedMotion ? 0.14 : 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="relative w-full max-w-[360px] rounded-[20px] bg-white/90 dark:bg-slate-950/75 border border-slate-200/90 dark:border-sky-400/20 backdrop-blur-xl shadow-2xl px-7 py-9 flex flex-col items-center text-center gap-4"
          >
            <span className="admin-corner admin-corner--tl" aria-hidden="true" />
            <span className="admin-corner admin-corner--tr" aria-hidden="true" />
            <span className="admin-corner admin-corner--bl" aria-hidden="true" />
            <span className="admin-corner admin-corner--br" aria-hidden="true" />

            <div className="admin-emblem" aria-hidden="true">
              <span className="admin-emblem-orbit--outer" />
              <span className="admin-emblem-orbit--inner">
                <span className="admin-emblem-satellite" />
              </span>
              <span className="admin-emblem-core">
                <ShieldCheck size={17} strokeWidth={2} />
              </span>
            </div>

            <div className="inline-flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-sky-600 dark:text-sky-300">
              <span className="admin-status-dot" aria-hidden="true" />
              <span>ADMIN CONSOLE</span>
            </div>

            <h1 className="font-['Outfit'] text-xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
              Verifying Session...
            </h1>

            <div className="w-full max-w-[220px] pt-1">
              <div className="admin-scan-track" aria-hidden="true">
                <span className="admin-scan-bar" />
              </div>
            </div>
          </motion.section>
        ) : (
          <motion.div
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 16, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: prefersReducedMotion ? 0.16 : 0.42, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-[420px]"
          >
            <motion.div animate={shakeControls}>
              <CryoSpotlightCard
                as="section"
                aria-labelledby="admin-signin-title"
                className="relative rounded-[20px] bg-white/90 dark:bg-slate-950/75 border border-slate-200/90 dark:border-sky-400/20 backdrop-blur-xl shadow-[0_24px_72px_rgba(15,23,42,0.12)] dark:shadow-[0_24px_72px_rgba(2,6,23,0.78)] p-7 sm:p-9"
              >
                <span className="admin-corner admin-corner--tl" aria-hidden="true" />
                <span className="admin-corner admin-corner--tr" aria-hidden="true" />
                <span className="admin-corner admin-corner--bl" aria-hidden="true" />
                <span className="admin-corner admin-corner--br" aria-hidden="true" />

                {/* Card Header */}
                <div className="flex flex-col items-center text-center mb-7">
                  <div className="admin-emblem mb-4" aria-hidden="true">
                    <span className="admin-emblem-orbit--outer" />
                    <span className="admin-emblem-orbit--inner">
                      <span className="admin-emblem-satellite" />
                    </span>
                    <span className="admin-emblem-core">
                      <ShieldCheck size={18} strokeWidth={2} />
                    </span>
                  </div>

                  <div className="inline-flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-sky-600 dark:text-sky-300 mb-2">
                    <span className="admin-status-dot" aria-hidden="true" />
                    <span>PORTFOLIO ADMIN</span>
                  </div>

                  <h1
                    id="admin-signin-title"
                    className="font-['Outfit'] text-2xl sm:text-[1.75rem] font-extrabold tracking-tight text-slate-900 dark:text-slate-50"
                  >
                    Admin Sign In
                  </h1>

                  <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400 max-w-xs leading-relaxed">
                    Authenticate to manage projects, media, and site controls.
                  </p>
                </div>

                {/* Accessible Autofill Sign-In Form */}
                <form onSubmit={handleAuthSubmit} className="space-y-4">
                  <div>
                    <label
                      htmlFor="admin-email"
                      className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5"
                    >
                      Email
                    </label>
                    <div className="relative">
                      <Mail
                        size={16}
                        aria-hidden="true"
                        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500 pointer-events-none"
                      />
                      <input
                        id="admin-email"
                        name="email"
                        type="email"
                        autoComplete="username"
                        spellCheck={false}
                        enterKeyHint="next"
                        required
                        placeholder="you@example.com"
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          if (error) setError('');
                        }}
                        className="admin-field-input w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-slate-50/90 dark:bg-slate-900/80 border border-slate-300/90 dark:border-white/15 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-sky-500 dark:focus:border-sky-400 focus:ring-2 focus:ring-sky-500/20 transition-colors"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="admin-password"
                      className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5"
                    >
                      Password
                    </label>
                    <div className="relative">
                      <Lock
                        size={16}
                        aria-hidden="true"
                        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500 pointer-events-none"
                      />
                      <input
                        id="admin-password"
                        name="password"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="current-password"
                        enterKeyHint="done"
                        required
                        placeholder="Enter password"
                        value={password}
                        onChange={(e) => {
                          setPassword(e.target.value);
                          if (error) setError('');
                        }}
                        className="admin-field-input w-full pl-10 pr-11 py-2.5 rounded-xl bg-slate-50/90 dark:bg-slate-900/80 border border-slate-300/90 dark:border-white/15 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-sky-500 dark:focus:border-sky-400 focus:ring-2 focus:ring-sky-500/20 transition-colors"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        aria-pressed={showPassword}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg flex items-center justify-center text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-white/10 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-sky-500"
                      >
                        {showPassword ? <EyeOff size={16} aria-hidden="true" /> : <Eye size={16} aria-hidden="true" />}
                      </button>
                    </div>
                  </div>

                  <AnimatePresence mode="wait">
                    {error && (
                      <motion.div
                        key="auth-error"
                        role="alert"
                        aria-live="assertive"
                        initial={{ opacity: 0, y: -4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        transition={{ duration: 0.18 }}
                        className="flex items-start gap-2.5 rounded-xl border border-red-300 dark:border-red-500/35 bg-red-50/90 dark:bg-red-500/10 px-3.5 py-2.5 text-xs sm:text-sm text-red-700 dark:text-red-300"
                      >
                        <AlertCircle size={16} className="shrink-0 mt-0.5" aria-hidden="true" />
                        <span>{error}</span>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full mt-2 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-sky-500 to-cyan-500 hover:from-sky-400 hover:to-cyan-400 disabled:opacity-65 disabled:cursor-not-allowed text-white font-semibold text-sm py-3 px-4 shadow-lg shadow-sky-500/20 transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
                  >
                    {submitting ? (
                      <>
                        <Loader2 size={16} className="animate-spin" aria-hidden="true" />
                        <span>Signing In...</span>
                      </>
                    ) : (
                      <>
                        <span>Sign In</span>
                        <ArrowRight size={16} aria-hidden="true" />
                      </>
                    )}
                  </button>
                </form>

                {/* Minimal Card Footer */}
                <footer className="mt-7 pt-4 border-t border-slate-200/80 dark:border-white/10 flex items-center justify-between gap-2 font-mono text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  <span>KWEYL-PORTFOLIO.ME</span>
                  <span>SUPABASE AUTH</span>
                </footer>
              </CryoSpotlightCard>
            </motion.div>
          </motion.div>
        )}
      </main>
    </div>
  );
}

export default AdminDashboard;
