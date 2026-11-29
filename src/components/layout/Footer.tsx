'use client';

import React from 'react';
import Link from 'next/link';
import { 
  ShieldCheck, 
  Mail, 
  Phone, 
  MessageSquare, 
  Lock, 
  Heart,
  ExternalLink 
} from 'lucide-react';

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="mt-auto border-t border-vault-border bg-vault-creamLight/80 backdrop-blur-md select-none">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Main Footer Row */}
        <div className="flex flex-col lg:flex-row items-center justify-between gap-6 pb-6 border-b border-vault-border/60">
          {/* Left Brand Identity & Security Lock */}
          <div className="flex flex-wrap items-center gap-3">
            <Link href="/" className="flex items-center gap-2 group">
              <div className="w-8 h-8 rounded-xl bg-vault-cream flex items-center justify-center p-1 border border-vault-border shadow-xs group-hover:scale-105 transition-transform">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/brand/pockmate-icon.svg" alt="POCKMATE" className="w-full h-full object-contain" />
              </div>
              <span className="font-black text-sm tracking-tight text-vault-brown">
                POCK<span className="text-vault-green">MATE</span>
              </span>
            </Link>

            <span className="text-vault-border hidden sm:inline">|</span>

            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-[10px] font-bold">
              <Lock className="w-3 h-3 text-emerald-700" />
              <span>256-Bit SSL • Private & Isolated</span>
            </div>
          </div>

          {/* Center Navigation Links */}
          <div className="flex flex-wrap items-center justify-center gap-x-4 sm:gap-x-6 gap-y-2 text-xs font-semibold text-vault-brown">
            <Link href="/" className="hover:text-vault-green transition-colors">
              Dashboard
            </Link>
            <Link href="/accounts" className="hover:text-vault-green transition-colors">
              Accounts
            </Link>
            <Link href="/transactions" className="hover:text-vault-green transition-colors">
              Transactions
            </Link>
            <Link href="/repayments" className="hover:text-vault-green transition-colors">
              Repayments
            </Link>
            <Link href="/budgets" className="hover:text-vault-green transition-colors">
              Budgets
            </Link>
            <Link href="/recurring" className="hover:text-vault-green transition-colors">
              Auto-Pay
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
            <button
              onClick={() => window.dispatchEvent(new Event('open-contact-modal'))}
              className="text-vault-green hover:underline font-bold transition-colors cursor-pointer"
            >
              Contact Support
            </button>
          </div>

          {/* Right Contact Actions: Clickable Phone, Email, WhatsApp */}
          <div className="flex flex-wrap items-center justify-center gap-2">
            <a
              href="mailto:support@pockmate.app"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-vault-cream hover:bg-vault-cream/80 text-vault-brown border border-vault-border text-xs font-medium transition-all"
              title="Send an email to support"
            >
              <Mail className="w-3.5 h-3.5 text-vault-green" />
              <span>support@pockmate.app</span>
            </a>

            <a
              href="tel:+919876543210"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-vault-cream hover:bg-vault-cream/80 text-vault-brown border border-vault-border text-xs font-medium transition-all"
              title="Call student helpline"
            >
              <Phone className="w-3.5 h-3.5 text-vault-brown" />
              <span>+91 98765 43210</span>
            </a>

            <a
              href="https://wa.me/919876543210?text=Hi%20POCKMATE%20Team%2C%20I%20need%20help%20with%20my%20wallet"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white text-xs font-bold shadow-xs transition-all"
              title="Chat with support on WhatsApp"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>WhatsApp</span>
            </a>
          </div>
        </div>

        {/* Bottom Sub-row */}
        <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-vault-subtle">
          <p>© {currentYear} POCKMATE. All rights reserved. Built for students & campus life.</p>
          <div className="flex items-center gap-3">
            <span>Client-verified</span>
            <span>•</span>
            <span className="text-emerald-700 font-semibold flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-pulse" />
              Systems Operational
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
