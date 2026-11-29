'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { 
  UserPlus, 
  Lock, 
  User as UserIcon, 
  Mail, 
  ArrowRight, 
  AlertCircle, 
  ShieldCheck,
  CheckCircle2,
  Sparkles
} from 'lucide-react';

export default function RegisterPage() {
  const router = useRouter();
  const { user, register } = useAuth();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    document.title = 'Create Student Account | POCKMATE';
    if (user) {
      router.push('/');
    }
  }, [user, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !email.trim() || !username.trim() || !password) {
      setError('Please fill in all the required fields.');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    setError('');
    setSubmitting(true);

    const res = await register(fullName.trim(), email.trim(), username.trim(), password);
    setSubmitting(false);

    if (!res.success) {
      setError(res.error || 'Failed to create your account.');
    } else {
      router.push('/');
    }
  };

  return (
    <div className="min-h-screen bg-vault-bg flex flex-col justify-center items-center px-4 py-12">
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
          <h1 className="text-2xl font-bold text-vault-brown">Create your student wallet</h1>
          <p className="text-sm text-vault-muted mt-1">
            Track your personal bank accounts, campus UPI, and pocket money.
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
                Full Name
              </label>
              <div className="relative">
                <UserIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-vault-subtle" />
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={e => setFullName(e.target.value)}
                  placeholder="e.g. Rohan Sharma"
                  className="w-full bg-vault-cream/50 focus:bg-white text-sm text-vault-text placeholder:text-vault-subtle pl-10 pr-4 py-2.5 rounded-2xl border border-vault-border focus:border-vault-brown focus:outline-none transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-vault-brown mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-vault-subtle" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="e.g. rohan@college.edu"
                  className="w-full bg-vault-cream/50 focus:bg-white text-sm text-vault-text placeholder:text-vault-subtle pl-10 pr-4 py-2.5 rounded-2xl border border-vault-border focus:border-vault-brown focus:outline-none transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-vault-brown mb-1.5">
                Username
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-bold text-vault-subtle">@</span>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={e => setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ''))}
                  placeholder="rohan_sharma"
                  className="w-full bg-vault-cream/50 focus:bg-white text-sm text-vault-text placeholder:text-vault-subtle pl-10 pr-4 py-2.5 rounded-2xl border border-vault-border focus:border-vault-brown focus:outline-none transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-vault-brown mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-vault-subtle" />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="w-full bg-vault-cream/50 focus:bg-white text-sm text-vault-text placeholder:text-vault-subtle pl-10 pr-4 py-2.5 rounded-2xl border border-vault-border focus:border-vault-brown focus:outline-none transition-all"
                />
              </div>
            </div>

            {/* Feature Perks */}
            <div className="py-2 space-y-1.5 text-xs text-vault-muted border-t border-b border-vault-border/60 my-2">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-vault-green" />
                <span>Private 4-bank student ledger (Kotak, SBI, UPI, Cash)</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-vault-green" />
                <span>Isolated data — only you can view your transactions</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 px-4 rounded-2xl bg-vault-green hover:bg-vault-green-600 active:scale-[0.99] text-white font-semibold text-sm shadow-soft flex items-center justify-center gap-2 transition-all disabled:opacity-60"
            >
              {submitting ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <span>Create Account</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        </div>

        {/* Bottom Switch Link */}
        <div className="text-center mt-6">
          <p className="text-xs text-vault-muted">
            Already have an account?{' '}
            <Link
              href="/login"
              className="font-bold text-vault-brown hover:text-vault-green transition-colors"
            >
              Sign in to your wallet
            </Link>
          </p>
        </div>

        {/* Privacy Note */}
        <div className="mt-8 flex items-center justify-center gap-2 text-center text-[11px] text-vault-subtle">
          <ShieldCheck className="w-3.5 h-3.5 text-vault-green" />
          <span>Encrypted passwords & multi-tenant database isolation.</span>
        </div>
      </div>
    </div>
  );
}
