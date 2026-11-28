'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Wallet,
  Receipt,
  ArrowLeftRight,
  HandCoins,
  PieChart,
  Target,
  BarChart3,
  CalendarClock,
  FileSpreadsheet,
  Settings,
  ShieldCheck,
  ChevronRight,
  LogOut,
  User as UserIcon,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/context/AuthContext';

export const NAV_ITEMS = [
  { href: '/', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/accounts', label: 'My Accounts', icon: Wallet },
  { href: '/transactions', label: 'Transactions', icon: Receipt },
  { href: '/transfers', label: 'Transfers', icon: ArrowLeftRight },
  { href: '/repayments', label: 'Repayment Manager', icon: HandCoins, badge: 'Important' },
  { href: '/income-expense', label: 'Income & Expenses', icon: PieChart },
  { href: '/budgets', label: 'Budgets', icon: Target },
  { href: '/analytics', label: 'Analytics', icon: BarChart3 },
  { href: '/recurring', label: 'Auto-Pay & EMI', icon: CalendarClock, badge: 'Auto' },
  { href: '/reports', label: 'Reports', icon: FileSpreadsheet },
  { href: '/settings', label: 'Settings', icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();

  return (
    <aside className="hidden lg:flex lg:flex-col w-64 bg-vault-creamLight border-r border-vault-border h-screen sticky top-0 z-30 select-none shrink-0 self-start overflow-hidden">
      {/* Brand Header */}
      <div className="p-5 border-b border-vault-border">
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="w-10 h-10 rounded-2xl bg-vault-cream flex items-center justify-center p-1.5 border border-vault-border shadow-xs group-hover:scale-105 transition-transform shrink-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/pockmate-icon.svg" alt="POCKMATE Icon" className="w-full h-full object-contain" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-black text-lg tracking-tight text-vault-brown">POCK<span className="text-vault-green">MATE</span></span>
              <span className="text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-full bg-vault-green/20 text-vault-green-700">Student</span>
            </div>
            <p className="text-[10px] text-vault-muted font-medium leading-tight mt-0.5">Your pocket money, in control.</p>
          </div>
        </Link>
      </div>

      {/* Navigation List */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        <div className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-vault-subtle">
          Main Navigation
        </div>
        {NAV_ITEMS.map(item => {
          const Icon = item.icon;
          const isActive = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'group flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-150',
                isActive
                  ? 'bg-vault-brown text-white shadow-sm'
                  : 'text-vault-muted hover:text-vault-brown hover:bg-vault-cream'
              )}
            >
              <div className="flex items-center gap-3">
                <Icon
                  className={cn(
                    'w-4 h-4 transition-colors',
                    isActive ? 'text-vault-green' : 'text-vault-subtle group-hover:text-vault-brown'
                  )}
                />
                <span>{item.label}</span>
              </div>
              {item.badge && (
                <span
                  className={cn(
                    'text-[10px] font-bold px-1.5 py-0.5 rounded-full uppercase tracking-wider',
                    isActive
                      ? 'bg-vault-orange text-white'
                      : 'bg-vault-orange/15 text-vault-orange-700'
                  )}
                >
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Bottom User Profile / Footer Info */}
      <div className="p-3.5 border-t border-vault-border/80 bg-vault-cream/40">
        {user ? (
          <div className="flex items-center justify-between gap-2 p-2 rounded-xl bg-white border border-vault-border/80">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-vault-green/20 text-vault-green-700 font-bold flex items-center justify-center text-xs shrink-0">
                {user.fullName ? user.fullName[0].toUpperCase() : 'U'}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-vault-brown truncate leading-tight">{user.fullName}</p>
                <p className="text-[10px] text-vault-subtle font-mono truncate leading-tight">@{user.username}</p>
              </div>
            </div>
            <button
              onClick={() => logout()}
              title="Sign Out"
              className="p-1.5 rounded-lg text-vault-subtle hover:text-red-600 hover:bg-red-50 transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <div className="flex items-center justify-between text-xs text-vault-muted">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-vault-green animate-pulse" />
              <span className="font-medium text-vault-brown">Multi-Bank Ledger</span>
            </div>
            <Link href="/login" className="text-xs font-bold text-vault-green hover:underline">
              Sign In
            </Link>
          </div>
        )}
      </div>
    </aside>
  );
}
