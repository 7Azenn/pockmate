'use client';

import React from 'react';
import Link from 'next/link';
import { ShieldCheck, Heart, Sparkles } from 'lucide-react';

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="mt-auto border-t border-vault-border bg-vault-creamLight/60 backdrop-blur-sm select-none">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          {/* Left Brand Identity */}
          <div className="flex items-center gap-3">
            <Link href="/" className="flex items-center gap-2 group">
              <div className="w-8 h-8 rounded-xl bg-vault-cream flex items-center justify-center p-1 border border-vault-border shadow-xs group-hover:scale-105 transition-transform">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/brand/pockmate-icon.svg" alt="POCKMATE" className="w-full h-full object-contain" />
              </div>
              <div>
                <span className="font-black text-sm tracking-tight text-vault-brown">
                  POCK<span className="text-vault-green">MATE</span>
                </span>
                <span className="hidden sm:inline-block ml-2 text-[10px] font-semibold text-vault-subtle">
                  — Your pocket money, in control.
                </span>
              </div>
            </Link>

            <span className="text-vault-border">|</span>

            <div className="flex items-center gap-1.5 text-[11px] font-medium text-vault-muted">
              <ShieldCheck className="w-3.5 h-3.5 text-vault-green" />
              <span className="hidden sm:inline">100% Local & Private</span>
            </div>
          </div>

          {/* Quick Nav Links */}
          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1.5 text-xs font-semibold text-vault-brown">
            <Link href="/" className="hover:text-vault-green transition-colors">
              Dashboard
            </Link>
            <Link href="/accounts" className="hover:text-vault-green transition-colors">
              Accounts
            </Link>
            <Link href="/repayments" className="hover:text-vault-green transition-colors">
              Repayments
            </Link>
            <Link href="/budgets" className="hover:text-vault-green transition-colors">
              Budgets
            </Link>
            <Link href="/recurring" className="hover:text-vault-green transition-colors">
              Auto-Pay & EMI
            </Link>
            <Link href="/reports" className="hover:text-vault-green transition-colors">
              Reports
            </Link>
            <Link href="/settings" className="hover:text-vault-green transition-colors">
              Settings
            </Link>
            <Link href="/privacy" className="text-vault-muted hover:text-vault-brown transition-colors">
              Privacy
            </Link>
            <Link href="/terms" className="text-vault-muted hover:text-vault-brown transition-colors">
              Terms
            </Link>
          </div>

          {/* Right Copyright & Tag */}
          <div className="text-center md:text-right">
            <p className="text-[11px] font-medium text-vault-subtle">
              © {currentYear} POCKMATE • Student-first Personal Finance
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
