import React from 'react';
import Link from 'next/link';
import { 
  ArrowLeft, 
  LayoutDashboard, 
  Wallet, 
  Receipt, 
  HelpCircle, 
  Search,
  Compass
} from 'lucide-react';

export const metadata = {
  title: '404 — Page Not Found',
  description: 'The page you are looking for does not exist on POCKMATE.',
};

export default function NotFound() {
  return (
    <div className="min-h-[75vh] flex flex-col items-center justify-center text-center px-4 py-12 animate-fade-in">
      {/* 404 Badge */}
      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-vault-orange/15 border border-vault-orange/30 text-vault-orange text-xs font-bold uppercase tracking-wider mb-4">
        <Compass className="w-3.5 h-3.5 animate-spin" style={{ animationDuration: '6s' }} />
        <span>Error 404 • Missing Ledger Route</span>
      </div>

      {/* Main Illustration Icon */}
      <div className="w-20 h-20 rounded-3xl bg-vault-cream flex items-center justify-center text-vault-brown mb-5 border border-vault-border shadow-soft">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/brand/pockmate-icon.svg" alt="POCKMATE" className="w-10 h-10 object-contain opacity-80" />
      </div>

      <h1 className="text-3xl sm:text-4xl font-extrabold text-vault-brown tracking-tight">
        Oops! Page not found
      </h1>

      <p className="text-sm text-vault-muted max-w-md mt-2 mb-8 leading-relaxed">
        The financial section, transaction record, or account URL you are trying to visit has either moved or does not exist in your wallet vault.
      </p>

      {/* Primary Action Button */}
      <div className="flex flex-wrap items-center justify-center gap-3 mb-10">
        <Link
          href="/"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-vault-brown hover:bg-vault-brown/90 active:scale-95 text-white font-semibold text-sm shadow-soft transition-all"
        >
          <LayoutDashboard className="w-4 h-4" />
          <span>Return to Dashboard</span>
        </Link>
        <Link
          href="/transactions"
          className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-vault-cream hover:bg-vault-cream/80 text-vault-brown border border-vault-border font-semibold text-sm transition-all"
        >
          <Receipt className="w-4 h-4" />
          <span>View Transactions</span>
        </Link>
      </div>

      {/* Quick Links Grid */}
      <div className="w-full max-w-lg p-5 rounded-3xl bg-white border border-vault-border shadow-xs text-left">
        <p className="text-xs font-bold uppercase tracking-wider text-vault-subtle mb-3">
          Popular Destinations
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs font-medium text-vault-brown">
          <Link
            href="/accounts"
            className="flex items-center gap-2 p-2.5 rounded-xl hover:bg-vault-cream border border-transparent hover:border-vault-border transition-colors"
          >
            <Wallet className="w-4 h-4 text-vault-green" />
            <span>My Accounts</span>
          </Link>
          <Link
            href="/transfers"
            className="flex items-center gap-2 p-2.5 rounded-xl hover:bg-vault-cream border border-transparent hover:border-vault-border transition-colors"
          >
            <Compass className="w-4 h-4 text-vault-orange" />
            <span>Transfers</span>
          </Link>
          <Link
            href="/budgets"
            className="flex items-center gap-2 p-2.5 rounded-xl hover:bg-vault-cream border border-transparent hover:border-vault-border transition-colors"
          >
            <Search className="w-4 h-4 text-purple-600" />
            <span>Budgets</span>
          </Link>
          <Link
            href="/repayments"
            className="flex items-center gap-2 p-2.5 rounded-xl hover:bg-vault-cream border border-transparent hover:border-vault-border transition-colors"
          >
            <Receipt className="w-4 h-4 text-emerald-600" />
            <span>Repayments</span>
          </Link>
          <Link
            href="/recurring"
            className="flex items-center gap-2 p-2.5 rounded-xl hover:bg-vault-cream border border-transparent hover:border-vault-border transition-colors"
          >
            <Compass className="w-4 h-4 text-blue-600" />
            <span>Auto-Pay EMI</span>
          </Link>
          <Link
            href="/settings"
            className="flex items-center gap-2 p-2.5 rounded-xl hover:bg-vault-cream border border-transparent hover:border-vault-border transition-colors"
          >
            <HelpCircle className="w-4 h-4 text-vault-brown" />
            <span>Help & Settings</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
