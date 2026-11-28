'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Wallet,
  Receipt,
  HandCoins,
  Menu,
  X,
  Plus,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { NAV_ITEMS } from './Sidebar';

interface MobileNavProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenQuickActions: (defaultTab?: 'income' | 'expense' | 'transfer' | 'advance' | 'repayment' | 'account') => void;
}

export function MobileNav({ isOpen, onClose, onOpenQuickActions }: MobileNavProps) {
  const pathname = usePathname();

  return (
    <>
      {/* Mobile Drawer Backdrop */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 bg-vault-brown/40 backdrop-blur-sm z-40 lg:hidden transition-opacity"
        />
      )}

      {/* Slide-out Drawer */}
      <div
        className={cn(
          'fixed inset-y-0 left-0 w-72 bg-vault-creamLight border-r border-vault-border z-50 transform transition-transform duration-250 ease-in-out lg:hidden flex flex-col',
          isOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <div className="p-4 border-b border-vault-border flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-vault-cream flex items-center justify-center p-1 border border-vault-border shadow-xs">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/brand/pockmate-icon.svg" alt="POCKMATE" className="w-full h-full object-contain" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-black text-base tracking-tight text-vault-brown">POCK<span className="text-vault-green">MATE</span></span>
                <span className="text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.2 rounded-full bg-vault-green/20 text-vault-green-700">Student</span>
              </div>
              <p className="text-[9px] text-vault-muted font-medium">Your pocket money, in control.</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 text-vault-brown hover:bg-vault-cream rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map(item => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                className={cn(
                  'flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium',
                  isActive ? 'bg-vault-brown text-white' : 'text-vault-muted hover:bg-vault-cream hover:text-vault-brown'
                )}
              >
                <div className="flex items-center gap-3">
                  <Icon className={cn('w-4 h-4', isActive ? 'text-vault-green' : 'text-vault-subtle')} />
                  <span>{item.label}</span>
                </div>
                {item.badge && (
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-vault-orange text-white uppercase">
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Mobile Bottom Quick Bar */}
      <nav className="fixed bottom-0 inset-x-0 bg-white/95 backdrop-blur-md border-t border-vault-border z-30 lg:hidden px-3 py-2 flex items-center justify-around shadow-dropdown">
        <Link
          href="/"
          className={cn(
            'flex flex-col items-center gap-1 text-[10px] font-medium transition-colors',
            pathname === '/' ? 'text-vault-brown font-bold' : 'text-vault-subtle'
          )}
        >
          <LayoutDashboard className="w-5 h-5" />
          <span>Overview</span>
        </Link>

        <Link
          href="/accounts"
          className={cn(
            'flex flex-col items-center gap-1 text-[10px] font-medium transition-colors',
            pathname.startsWith('/accounts') ? 'text-vault-brown font-bold' : 'text-vault-subtle'
          )}
        >
          <Wallet className="w-5 h-5" />
          <span>Accounts</span>
        </Link>

        {/* Center Action Button */}
        <button
          onClick={() => onOpenQuickActions()}
          className="w-11 h-11 -mt-5 rounded-full bg-vault-green text-white flex items-center justify-center shadow-lg active:scale-95 transition-transform"
          aria-label="New Transaction"
        >
          <Plus className="w-6 h-6 stroke-[2.5]" />
        </button>

        <Link
          href="/repayments"
          className={cn(
            'flex flex-col items-center gap-1 text-[10px] font-medium transition-colors',
            pathname.startsWith('/repayments') ? 'text-vault-brown font-bold' : 'text-vault-subtle'
          )}
        >
          <HandCoins className="w-5 h-5 text-vault-orange" />
          <span>Repay</span>
        </Link>

        <Link
          href="/transactions"
          className={cn(
            'flex flex-col items-center gap-1 text-[10px] font-medium transition-colors',
            pathname.startsWith('/transactions') ? 'text-vault-brown font-bold' : 'text-vault-subtle'
          )}
        >
          <Receipt className="w-5 h-5" />
          <span>History</span>
        </Link>
      </nav>
    </>
  );
}
