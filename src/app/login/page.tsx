'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { 
  LogIn, 
  Lock, 
  User as UserIcon, 
  ArrowRight, 
  AlertCircle, 
  Sparkles, 
  ShieldCheck,
  CheckCircle2,
  Wallet
} from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const { user, login } = useAuth();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    document.title = 'Sign In | POCKMATE';
    if (user) {
      router.push('/');
    }
  }, [user, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!identifier.trim() || !password) {
      setError('Please fill in both your email/username and password.');
      return;
    }

    setError('');
    setSubmitting(true);

    const res = await login(identifier.trim(), password);
    setSubmitting(false);

    if (!res.success) {
      setError(res.error || 'Failed to sign in. Please verify your credentials.');
    } else {
      router.push('/');
    }
  };

  const handleQuickFillAzenn = () => {
    setIdentifier('azenn');
    setPassword('password123');
    setError('');
  };

  const handleSignInAsAnkit = async () => {
    setError('');
    setSubmitting(true);
    try {
      const res = await fetch('/api/auth/demo', { method: 'POST' });
      const json = await res.json();
      if (json.success) {
        window.location.href = '/';
      } else {
        setError(json.error || 'Failed to start demo.');
      }
    } catch (err: any) {
      setError(err.message || 'Demo initialization error.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-vault-bg flex flex-col justify-center items-center px-4 py-12">
      {/* Container */}
      <div className="w-full max-w-md">
        {/* Brand Header */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2.5 mb-4 group">
            <div className="w-12 h-12 rounded-2xl bg-vault-cream flex items-center justify-center p-2 border border-vault-border shadow-soft group-hover:scale-105 transition-transform">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/brand/pockmate-icon.svg" alt="POCKMATE" className="w-full h-full object-contain" />
            </div>
            <div className="text-left">
              <span className="font-black text-2xl tracking-tight text-vault-brown">
                POCK<span className="text-vault-green">MATE</span>
              </span>
              <span className="block text-[11px] font-medium text-vault-muted">
                Your pocket money, in control.
              </span>
            </div>
          </Link>
          <h1 className="text-2xl font-bold text-vault-brown">Sign in to your wallet</h1>
          <p className="text-sm text-vault-muted mt-1">
            Access your private student accounts, campus UPI, and cash ledger.
          </p>
        </div>

        {/* Card */}
        <div className="bg-white rounded-3xl border border-vault-border shadow-soft p-6 sm:p-8">
          {error && (
            <div className="mb-5 p-3.5 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-start gap-2.5 animate-fade-in">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-vault-brown mb-1.5">
                Email or Username
              </label>
              <div className="relative">
                <UserIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-vault-subtle" />
                <input
                  type="text"
                  required
                  value={identifier}
                  onChange={e => setIdentifier(e.target.value)}
                  placeholder="e.g. azenn or you@college.edu"
                  className="w-full bg-vault-cream/50 focus:bg-white text-sm text-vault-text placeholder:text-vault-subtle pl-10 pr-4 py-2.5 rounded-2xl border border-vault-border focus:border-vault-brown focus:outline-none transition-all"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold text-vault-brown">
                  Password
                </label>
              </div>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-vault-subtle" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-vault-cream/50 focus:bg-white text-sm text-vault-text placeholder:text-vault-subtle pl-10 pr-4 py-2.5 rounded-2xl border border-vault-border focus:border-vault-brown focus:outline-none transition-all"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full mt-2 py-3 px-4 rounded-2xl bg-vault-brown hover:bg-vault-brown/95 active:scale-[0.99] text-white font-semibold text-sm shadow-soft flex items-center justify-center gap-2 transition-all disabled:opacity-60"
            >
              {submitting ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <span>Sign In</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Demo & Quick Profiles */}
          <div className="mt-6 pt-5 border-t border-vault-border space-y-3">
            {/* 1-Click Ankit Kumar Demo */}
            <div>
              <div className="flex items-center justify-between text-xs text-vault-muted mb-2">
                <span className="font-semibold text-vault-brown flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-vault-orange" />
                  Instant Live Demo
                </span>
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 uppercase tracking-wider">
                  6 Accounts & Tour
                </span>
              </div>
              <button
                type="button"
                onClick={handleSignInAsAnkit}
                className="w-full p-3 rounded-2xl bg-gradient-to-r from-vault-cream to-vault-creamLight hover:from-vault-cream/80 hover:to-white border border-vault-green/30 text-left flex items-center justify-between group transition-all shadow-xs active:scale-[0.99]"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-vault-brown text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-sm">
                    AK
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <p className="text-xs font-bold text-vault-brown leading-tight">Ankit Kumar</p>
                      <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-vault-green/20 text-vault-green-700">Demo User</span>
                    </div>
                    <p className="text-[10px] text-vault-muted leading-tight mt-0.5">6 bank accounts • expenditures • animated guide</p>
                  </div>
                </div>
                <div className="flex items-center gap-1 text-[11px] font-bold text-vault-green group-hover:underline">
                  <span>Explore Demo</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </button>
            </div>

            {/* Quick Fill for Azenn */}
            <div>
              <button
                type="button"
                onClick={handleQuickFillAzenn}
                className="w-full p-2.5 rounded-2xl bg-white hover:bg-vault-cream/60 border border-vault-border/80 text-left flex items-center justify-between group transition-all"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-xl bg-vault-green/20 text-vault-green-700 flex items-center justify-center font-bold text-xs shrink-0">
                    A
                  </div>
                  <div>
                    <p className="text-xs font-bold text-vault-brown leading-tight">Azenn</p>
                    <p className="text-[10px] text-vault-muted leading-tight">azenn@pockmate.app</p>
                  </div>
                </div>
                <span className="text-[11px] font-medium text-vault-subtle group-hover:text-vault-brown">
                  Auto-fill Form
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Switch Link */}
        <div className="text-center mt-6">
          <p className="text-xs text-vault-muted">
            New student?{' '}
            <Link
              href="/register"
              className="font-bold text-vault-green hover:text-vault-green-700 transition-colors"
            >
              Create your free student wallet
            </Link>
          </p>
        </div>

        {/* Privacy Note */}
        <div className="mt-8 flex items-center justify-center gap-2 text-center text-[11px] text-vault-subtle">
          <ShieldCheck className="w-3.5 h-3.5 text-vault-green" />
          <span>Your data is isolated and private to your account.</span>
        </div>
      </div>
    </div>
  );
}
