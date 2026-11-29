'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Wallet,
  Plus,
  Landmark,
  Building2,
  Smartphone,
  Radio,
  Globe,
  Banknote,
  Coins,
  ArrowRight,
  TrendingUp,
  TrendingDown,
  Archive,
  Edit,
  Trash2,
  RefreshCw,
  HandCoins,
} from 'lucide-react';
import { AccountLedgerSummary, Currency } from '@/lib/types';
import { formatCurrency } from '@/lib/utils';
import { QuickActionsModal } from '@/components/layout/QuickActionsModal';
import { motion } from 'framer-motion';
import { staggerContainer, fadeInUp, subtleCardHover } from '@/lib/animations';

const ICON_MAP: Record<string, any> = {
  Landmark,
  Building2,
  Smartphone,
  Radio,
  Globe,
  Wallet,
  Banknote,
  Coins,
};

export default function AccountsPage() {
  const [accounts, setAccounts] = useState<AccountLedgerSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingAccount, setEditingAccount] = useState<any>(null);

  useEffect(() => {
    document.title = 'My Accounts | POCKMATE';
    loadAccounts();
    window.addEventListener('vault-data-updated', loadAccounts);
    return () => window.removeEventListener('vault-data-updated', loadAccounts);
  }, []);

  const loadAccounts = async () => {
    try {
      const res = await fetch('/api/accounts');
      const json = await res.json();
      if (json.success && json.data) {
        setAccounts(json.data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleArchiveAccount = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to archive or remove "${name}"?`)) return;
    try {
      const res = await fetch(`/api/accounts?id=${id}`, { method: 'DELETE' });
      const json = await res.json();
      if (json.success) {
        loadAccounts();
      } else {
        alert(json.error);
      }
    } catch (e) {
      alert('Failed to archive account');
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
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-vault-brown">My Bank Accounts</h1>
          <p className="text-xs text-vault-muted mt-1">
            Manage your personal banking entities, currency allocations, and reserve limits
          </p>
        </div>

        <button
          onClick={() => { setEditingAccount(null); setModalOpen(true); }}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-vault-green hover:bg-vault-green-600 text-white text-xs font-semibold shadow-soft transition-all active:scale-95"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
          <span>Add Bank Account</span>
        </button>
      </div>

      {/* Account Cards Grid */}
      <motion.div
        variants={staggerContainer(0.06)}
        initial="hidden"
        animate="visible"
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
      >
        {accounts.map(item => {
          const acc = item.account;
          const Icon = ICON_MAP[acc.icon] || Landmark;
          const isForeign = acc.currency !== 'INR';

          return (
            <motion.div
              key={acc.id}
              variants={fadeInUp}
              whileHover={subtleCardHover}
              className="bg-white rounded-3xl p-6 border border-vault-border shadow-soft flex flex-col justify-between hover:shadow-card transition-shadow"
            >
              <div>
                {/* Header */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-12 h-12 rounded-2xl flex items-center justify-center text-white shadow-sm"
                      style={{ backgroundColor: acc.color || '#5A3E2B' }}
                    >
                      <Icon className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="font-bold text-base text-vault-brown">{acc.name}</h3>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        {acc.accountNumber && (
                          <span className="text-[10px] font-mono font-medium px-1.5 py-0.2 rounded bg-vault-cream border border-vault-border text-vault-subtle">
                            {acc.accountNumber}
                          </span>
                        )}
                        {acc.nickname && acc.nickname !== acc.name && !acc.nickname.includes(acc.accountNumber || '') && (
                          <p className="text-xs text-vault-muted font-medium">{acc.nickname}</p>
                        )}
                      </div>
                    </div>
                  </div>

                  <span
                    className={`text-[10px] font-bold px-2.5 py-1 rounded-full font-mono uppercase ${
                      acc.type === 'cash'
                        ? 'bg-emerald-100 border border-emerald-200 text-emerald-800'
                        : 'bg-vault-cream border border-vault-border text-vault-brown'
                    }`}
                  >
                    {acc.type === 'cash' ? 'Cash' : acc.currency}
                  </span>
                </div>

                {/* Balances */}
                <div className="p-4 rounded-2xl bg-vault-cream/50 mb-4 border border-vault-border/60">
                  <div className="flex items-baseline justify-between">
                    <div>
                      <span className="text-[11px] font-semibold text-vault-subtle uppercase tracking-wider block">
                        Current Available Balance
                      </span>
                      <span className="text-2xl font-bold font-mono text-vault-brown">
                        {formatCurrency(item.currentBalance, acc.currency)}
                      </span>
                    </div>
                    {isForeign && (
                      <div className="text-right">
                        <span className="text-[10px] text-vault-subtle block">Converted Base</span>
                        <span className="text-sm font-bold font-mono text-vault-muted">
                          ≈ {formatCurrency(item.convertedBalance, 'INR')}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="mt-2 pt-2 border-t border-vault-border/60 flex items-center justify-between text-[11px] text-vault-subtle">
                    <span>Opening: {formatCurrency(item.openingBalance, acc.currency)}</span>
                    <span className="capitalize font-medium">{acc.type} Account</span>
                  </div>
                </div>

                {/* Account Details & Breakdown */}
                <div className="space-y-2 text-xs mb-4">
                  <div className="flex items-center justify-between py-1 border-b border-vault-border/40">
                    <span className="text-vault-muted">Total Money Received (Income):</span>
                    <span className="font-mono font-bold text-vault-green">
                      {formatCurrency(item.totalReceived, acc.currency)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between py-1 border-b border-vault-border/40">
                    <span className="text-vault-muted">Total Money Spent (Expenses):</span>
                    <span className="font-mono font-bold text-vault-orange">
                      {formatCurrency(item.totalSpent, acc.currency)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between py-1 border-b border-vault-border/40">
                    <span className="text-vault-muted">Inter-Bank Transfers In:</span>
                    <span className="font-mono font-bold text-vault-brown">
                      {formatCurrency(item.totalTransferredIn, acc.currency)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between py-1 border-b border-vault-border/40">
                    <span className="text-vault-muted">Inter-Bank Transfers Out:</span>
                    <span className="font-mono font-bold text-vault-brown">
                      {formatCurrency(item.totalTransferredOut, acc.currency)}
                    </span>
                  </div>

                  {item.owedToThisAccount > 0 && (
                    <div className="flex items-center justify-between py-1 text-emerald-700 font-medium">
                      <span>Owed to this Bank:</span>
                      <span className="font-mono font-bold">
                        {formatCurrency(item.owedToThisAccount, acc.currency)}
                      </span>
                    </div>
                  )}

                  {item.thisAccountOwes > 0 && (
                    <div className="flex items-center justify-between py-1 text-vault-orange font-medium">
                      <span>This Bank Owes Out:</span>
                      <span className="font-mono font-bold">
                        {formatCurrency(item.thisAccountOwes, acc.currency)}
                      </span>
                    </div>
                  )}
                </div>

                {acc.notes && (
                  <p className="text-[11px] text-vault-subtle bg-vault-cream/30 p-2.5 rounded-xl border border-vault-border/40 italic mb-4">
                    "{acc.notes}"
                  </p>
                )}
              </div>

              {/* Bottom Actions */}
              <div className="pt-3 border-t border-vault-border flex items-center justify-between">
                <button
                  onClick={() => handleArchiveAccount(acc.id, acc.name)}
                  className="p-2 text-vault-subtle hover:text-red-600 rounded-xl hover:bg-red-50 transition-colors text-xs flex items-center gap-1"
                  title="Archive or Delete Account"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Archive</span>
                </button>

                <Link
                  href={`/accounts/${acc.id}`}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-vault-brown text-white text-xs font-semibold hover:bg-vault-brown-600 transition-colors"
                >
                  <span>Statement & History</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </motion.div>
          );
        })}
      </motion.div>

      <QuickActionsModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        defaultTab="account"
        onSuccess={loadAccounts}
      />
    </div>
  );
}
