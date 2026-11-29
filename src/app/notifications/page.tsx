'use client';

import React, { useState, useEffect } from 'react';
import {
  Bell,
  CheckCircle2,
  Trash2,
  HandCoins,
  AlertTriangle,
  CalendarClock,
  ShieldCheck,
  TrendingDown,
} from 'lucide-react';
import { formatDateTime } from '@/lib/utils';
import { Notification } from '@/lib/types';

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    document.title = 'Notifications | POCKMATE';
    loadNotifications();
  }, []);

  const loadNotifications = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/notifications');
      const json = await res.json();
      if (json.success && json.data) {
        setNotifications(json.data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const markAllRead = async () => {
    try {
      await fetch('/api/notifications', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ readAll: true }),
      });
      loadNotifications();
    } catch (e) {
      // ignore
    }
  };

  const clearAll = async () => {
    if (!confirm('Are you sure you want to clear all notifications?')) return;
    try {
      await fetch('/api/notifications', { method: 'DELETE' });
      loadNotifications();
    } catch (e) {
      // ignore
    }
  };

  if (loading) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-vault-brown border-t-vault-green rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-vault-brown">Notification Center</h1>
          <p className="text-xs text-vault-muted mt-1">
            Real-time alerts for budget thresholds, pending repayment obligations, and recurring transactions
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={markAllRead}
            className="px-3.5 py-2 rounded-xl bg-white border border-vault-border text-xs font-semibold text-vault-brown hover:bg-vault-cream transition-colors"
          >
            Mark All Read
          </button>
          <button
            onClick={clearAll}
            className="px-3.5 py-2 rounded-xl bg-white border border-vault-border text-xs font-semibold text-red-600 hover:bg-red-50 transition-colors"
          >
            Clear All
          </button>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-vault-border shadow-soft overflow-hidden">
        {notifications.length === 0 ? (
          <div className="py-20 text-center text-xs text-vault-subtle space-y-2">
            <Bell className="w-8 h-8 mx-auto text-vault-subtle opacity-40" />
            <p className="font-semibold text-vault-brown">All Caught Up</p>
            <p>You have no notifications or outstanding ledger alerts at this time.</p>
          </div>
        ) : (
          <div className="divide-y divide-vault-border/60">
            {notifications.map(notif => {
              const isRepayment = notif.type === 'repayment';
              const isBudget = notif.type === 'budget';
              const isRecurring = notif.type === 'recurring';

              return (
                <div
                  key={notif.id}
                  className={`p-5 flex items-start justify-between gap-4 hover:bg-vault-cream/30 transition-colors ${
                    !notif.read ? 'bg-vault-green/5' : ''
                  }`}
                >
                  <div className="flex items-start gap-3.5">
                    <div
                      className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${
                        isRepayment
                          ? 'bg-vault-orange/15 text-vault-orange'
                          : isBudget
                          ? 'bg-red-100 text-red-700'
                          : isRecurring
                          ? 'bg-vault-green/20 text-vault-green-700'
                          : 'bg-vault-cream text-vault-brown'
                      }`}
                    >
                      {isRepayment && <HandCoins className="w-5 h-5" />}
                      {isBudget && <AlertTriangle className="w-5 h-5" />}
                      {isRecurring && <CalendarClock className="w-5 h-5" />}
                      {!isRepayment && !isBudget && !isRecurring && <Bell className="w-5 h-5" />}
                    </div>

                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-bold text-sm text-vault-brown">{notif.title}</h3>
                        {!notif.read && (
                          <span className="w-2 h-2 rounded-full bg-vault-green shrink-0" />
                        )}
                      </div>
                      <p className="text-xs text-vault-muted mt-1 leading-relaxed">{notif.message}</p>
                      <p className="text-[10px] text-vault-subtle mt-2 font-mono">
                        {new Date(notif.createdAt).toLocaleDateString([], {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
