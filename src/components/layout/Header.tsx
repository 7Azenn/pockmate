'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Search,
  Bell,
  Plus,
  Lock,
  Globe,
  Menu,
  X,
  Check,
  TrendingDown,
  HandCoins,
  Receipt,
  ArrowRight,
} from 'lucide-react';
import { formatCurrency } from '@/lib/utils';
import { Notification } from '@/lib/types';

interface HeaderProps {
  onOpenQuickActions: (defaultTab?: 'income' | 'expense' | 'transfer' | 'advance' | 'repayment' | 'account') => void;
  onToggleMobileMenu?: () => void;
  onLockApp?: () => void;
}

export function Header({ onOpenQuickActions, onToggleMobileMenu, onLockApp }: HeaderProps) {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [baseCurrency, setBaseCurrency] = useState('INR');
  const [cadRate, setCadRate] = useState(61.5);

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      const res = await fetch('/api/notifications');
      const json = await res.json();
      if (json.success && json.data) {
        setNotifications(json.data);
      }
    } catch (e) {
      // ignore
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/transactions?search=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  const markAllRead = async () => {
    try {
      await fetch('/api/notifications', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ readAll: true }),
      });
      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    } catch (e) {
      // ignore
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-vault-creamLight/95 backdrop-blur-md border-b border-vault-border px-4 lg:px-8 py-3.5 shadow-xs transition-all">
      <div className="flex items-center justify-between gap-4">
        {/* Mobile menu button & brand on mobile */}
        <div className="flex items-center gap-3 lg:hidden">
          <button
            onClick={onToggleMobileMenu}
            className="p-2 rounded-xl text-vault-brown hover:bg-vault-cream transition-colors"
            aria-label="Toggle Navigation"
          >
            <Menu className="w-5 h-5" />
          </button>
          <Link href="/" className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-vault-cream flex items-center justify-center p-0.5 border border-vault-border">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/brand/pockmate-icon.svg" alt="POCKMATE" className="w-full h-full object-contain" />
            </div>
            <span className="font-black text-base tracking-tight text-vault-brown">POCK<span className="text-vault-green">MATE</span></span>
          </Link>
        </div>

        {/* Global Search Bar */}
        <form onSubmit={handleSearch} className="flex-1 max-w-md hidden md:block">
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-vault-subtle" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search transactions, categories, reference IDs..."
              className="w-full bg-vault-cream/80 hover:bg-vault-cream focus:bg-white text-sm text-vault-text placeholder:text-vault-subtle pl-10 pr-4 py-2 rounded-xl border border-vault-border focus:border-vault-brown focus:outline-none transition-all"
            />
          </div>
        </form>

        {/* Right Action Icons & Buttons */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          {/* Base currency tag */}
          <div className="hidden xl:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-vault-cream border border-vault-border text-xs text-vault-muted">
            <Globe className="w-3.5 h-3.5 text-vault-brown" />
            <span className="font-mono font-medium text-vault-brown">Currency: INR (₹)</span>
          </div>

          {/* Quick Actions Dropdown / Modal Trigger */}
          <button
            onClick={() => onOpenQuickActions()}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-vault-green hover:bg-vault-green-600 text-white font-medium text-xs sm:text-sm shadow-soft transition-all active:scale-95"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span className="hidden sm:inline">New Entry</span>
          </button>

          {/* Notifications Center */}
          <div className="relative">
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              className="relative p-2 rounded-xl text-vault-brown hover:bg-vault-cream border border-transparent hover:border-vault-border transition-all"
              aria-label="Notifications"
            >
              <Bell className="w-4 h-4 text-vault-brown" />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 w-2.5 h-2.5 rounded-full bg-vault-orange ring-2 ring-white" />
              )}
            </button>

            {showNotifications && (
              <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-2xl shadow-dropdown border border-vault-border py-2 z-50 animate-fade-in">
                <div className="flex items-center justify-between px-4 py-2.5 border-b border-vault-border">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm text-vault-brown">Notifications</span>
                    {unreadCount > 0 && (
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-vault-orange/15 text-vault-orange">
                        {unreadCount} new
                      </span>
                    )}
                  </div>
                  {unreadCount > 0 && (
                    <button
                      onClick={markAllRead}
                      className="text-xs text-vault-green hover:text-vault-green-700 font-medium"
                    >
                      Mark all read
                    </button>
                  )}
                </div>

                <div className="max-h-80 overflow-y-auto divide-y divide-vault-border/60">
                  {notifications.length === 0 ? (
                    <div className="p-6 text-center text-xs text-vault-subtle">No notifications yet</div>
                  ) : (
                    notifications.slice(0, 6).map(notif => (
                      <div
                        key={notif.id}
                        className={`p-3.5 hover:bg-vault-cream/50 transition-colors ${
                          !notif.read ? 'bg-vault-green/5' : ''
                        }`}
                      >
                        <div className="flex items-start gap-2.5">
                          <span
                            className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${
                              notif.type === 'repayment'
                                ? 'bg-vault-orange'
                                : notif.type === 'budget'
                                ? 'bg-red-500'
                                : 'bg-vault-green'
                            }`}
                          />
                          <div className="flex-1">
                            <p className="text-xs font-semibold text-vault-brown">{notif.title}</p>
                            <p className="text-xs text-vault-muted mt-0.5 leading-relaxed">{notif.message}</p>
                            <p className="text-[10px] text-vault-subtle mt-1 font-mono">
                              {new Date(notif.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                <div className="p-2.5 border-t border-vault-border text-center">
                  <Link
                    href="/notifications"
                    onClick={() => setShowNotifications(false)}
                    className="text-xs font-semibold text-vault-brown hover:text-vault-green flex items-center justify-center gap-1"
                  >
                    <span>View all notifications</span>
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              </div>
            )}
          </div>

          {/* Quick PIN Lock button */}
          {onLockApp && (
            <button
              onClick={onLockApp}
              title="Lock Vault"
              className="p-2 rounded-xl text-vault-muted hover:text-vault-brown hover:bg-vault-cream border border-transparent hover:border-vault-border transition-all"
            >
              <Lock className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
