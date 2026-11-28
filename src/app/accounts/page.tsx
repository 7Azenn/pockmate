'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Wallet,
  Plus,
  Landmark,
  Building2,
  Building,
  Smartphone,
  Radio,
  Globe,
  ArrowRight,
  TrendingUp,
  TrendingDown,
  Trash2,
  HandCoins,
  Rows3,
  Table as TableIcon,
  LayoutGrid,
  Phone,
} from 'lucide-react';
import { AccountLedgerSummary } from '@/lib/types';
import { formatCurrency } from '@/lib/utils';
import { QuickActionsModal } from '@/components/layout/QuickActionsModal';

const ICON_MAP: Record<string, any> = {
  Landmark,
  Building2,
  Building,
  Smartphone,
  Radio,
  Globe,
};

export default function AccountsPage() {
  const [accounts, setAccounts] = useState<AccountLedgerSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingAccount, setEditingAccount] = useState<any>(null);
  const [viewMode, setViewMode] = useState<'rows' | 'table' | 'grid'>('rows');

  useEffect(() => {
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

  // Group accounts by registered phone number into separate rows
  const groupedByPhone = accounts.reduce((acc, item) => {
    const key = item.account.phoneNumber || item.account.accountNumber || 'Other';
    if (!acc[key]) acc[key] = [];
    acc[key].push(item);
    return acc;
  }, {} as Record<string, AccountLedgerSummary[]>);

  // Preferred phone number row ordering: (******0602), (******7727), (******0121)
  const preferredKeys = ['******0602', '******7727', '******0121'];
  const allKeys = Object.keys(groupedByPhone);
  const sortedKeys = [
    ...preferredKeys.filter(k => allKeys.includes(k)),
    ...allKeys.filter(k => !preferredKeys.includes(k)),
  ];

  const totalFundsAll = accounts.reduce((sum, item) => sum + item.currentBalance, 0);

  const renderCard = (item: AccountLedgerSummary) => {
    const acc = item.account;
    const Icon = ICON_MAP[acc.icon] || Landmark;
    const isForeign = acc.currency !== 'INR';
    const phoneNo = acc.phoneNumber || acc.accountNumber;

    return (
      <div
        key={acc.id}
        className="bg-white rounded-3xl p-6 border border-vault-border shadow-soft flex flex-col justify-between hover:shadow-card transition-all"
      >
        <div>
          {/* Header */}
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center gap-3">
              <div
                className="w-12 h-12 rounded-2xl flex items-center justify-center text-white shadow-sm shrink-0"
                style={{ backgroundColor: acc.color || '#5A3E2B' }}
              >
                <Icon className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-base text-vault-brown">{acc.name}</h3>
                <div className="flex items-center gap-1.5 mt-0.5">
                  {phoneNo && (
                    <span className="text-[10px] font-mono font-bold px-1.5 py-0.2 rounded bg-vault-cream border border-vault-border text-vault-brown flex items-center gap-1">
                      <Smartphone className="w-3 h-3 text-vault-green shrink-0" />
                      <span>{phoneNo}</span>
                    </span>
                  )}
                  <p className="text-xs text-vault-muted font-medium">{acc.nickname || acc.bankName}</p>
                </div>
              </div>
            </div>

            <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-vault-cream border border-vault-border text-vault-brown font-mono uppercase">
              {acc.currency}
            </span>
          </div>

          {/* Balances */}
          <div className="p-4 rounded-2xl bg-vault-cream/50 mb-4 border border-vault-border/60">
            <div className="flex items-baseline justify-between">
              <div>
                <span className="text-[11px] font-semibold text-vault-subtle uppercase tracking-wider block">
                  Available Balance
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
              <span className="text-vault-muted">Money Received (Income):</span>
              <span className="font-mono font-bold text-vault-green">
                {formatCurrency(item.totalReceived, acc.currency)}
              </span>
            </div>
            <div className="flex items-center justify-between py-1 border-b border-vault-border/40">
              <span className="text-vault-muted">Money Spent (Expenses):</span>
              <span className="font-mono font-bold text-vault-orange">
                {formatCurrency(item.totalSpent, acc.currency)}
              </span>
            </div>
            <div className="flex items-center justify-between py-1 border-b border-vault-border/40">
              <span className="text-vault-muted">Inter-Bank In:</span>
              <span className="font-mono font-bold text-vault-brown">
                {formatCurrency(item.totalTransferredIn, acc.currency)}
              </span>
            </div>
            <div className="flex items-center justify-between py-1 border-b border-vault-border/40">
              <span className="text-vault-muted">Inter-Bank Out:</span>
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
            <span>Statement</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-vault-brown flex items-center gap-2.5">
            <span>My Bank Accounts</span>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-vault-green/20 text-vault-green-700">
              Separated by Registered Phone Number
            </span>
          </h1>
          <p className="text-xs text-vault-muted mt-1">
            Accounts organized into dedicated horizontal rows by phone number: (******0602), (******7727), (******0121)
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* View Mode Switcher */}
          <div className="flex items-center bg-vault-cream p-1 rounded-xl border border-vault-border text-xs">
            <button
              onClick={() => setViewMode('rows')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold transition-all ${
                viewMode === 'rows'
                  ? 'bg-vault-brown text-white shadow-xs'
                  : 'text-vault-muted hover:text-vault-brown'
              }`}
              title="Organized in separate horizontal rows per phone number"
            >
              <Rows3 className="w-3.5 h-3.5" />
              <span>Rows by Phone</span>
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold transition-all ${
                viewMode === 'table'
                  ? 'bg-vault-brown text-white shadow-xs'
                  : 'text-vault-muted hover:text-vault-brown'
              }`}
              title="Table view with dedicated Phone Number column"
            >
              <TableIcon className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Table</span>
            </button>
            <button
              onClick={() => setViewMode('grid')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold transition-all ${
                viewMode === 'grid'
                  ? 'bg-vault-brown text-white shadow-xs'
                  : 'text-vault-muted hover:text-vault-brown'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Flat Grid</span>
            </button>
          </div>

          <button
            onClick={() => { setEditingAccount(null); setModalOpen(true); }}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-vault-green hover:bg-vault-green-600 text-white text-xs font-semibold shadow-soft transition-all active:scale-95"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>Add Bank</span>
          </button>
        </div>
      </div>

      {/* Top 3 Summary Pillars for the 3 Phone Numbers */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {sortedKeys.map(phoneNum => {
          const items = groupedByPhone[phoneNum] || [];
          const rowTotal = items.reduce((sum, it) => sum + it.currentBalance, 0);
          const percent = totalFundsAll > 0 ? ((rowTotal / totalFundsAll) * 100).toFixed(1) : '0';

          return (
            <div
              key={`summary-${phoneNum}`}
              className="p-4 rounded-2xl bg-white border border-vault-border shadow-soft flex items-center justify-between"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-vault-cream flex items-center justify-center text-vault-brown border border-vault-border">
                  <Smartphone className="w-5 h-5 text-vault-green" />
                </div>
                <div>
                  <span className="text-xs font-bold font-mono text-vault-brown block">
                    Phone: {phoneNum}
                  </span>
                  <span className="text-[10px] text-vault-muted">
                    {items.map(it => it.account.bankName).join(', ')}
                  </span>
                </div>
              </div>
              <div className="text-right">
                <span className="text-sm font-bold font-mono text-vault-brown block">
                  {formatCurrency(rowTotal, 'INR')}
                </span>
                <span className="text-[10px] font-mono text-vault-subtle">
                  {percent}% of funds
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* VIEW 1: Dedicated Horizontal Rows by Phone Number */}
      {viewMode === 'rows' && (
        <div className="space-y-6">
          {sortedKeys.map((phoneNum, idx) => {
            const items = groupedByPhone[phoneNum] || [];
            const rowTotal = items.reduce((sum, it) => sum + it.currentBalance, 0);

            return (
              <div
                key={phoneNum}
                className="bg-vault-cream/30 rounded-3xl p-5 border border-vault-border space-y-4"
              >
                {/* Horizontal Row Banner Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-white border border-vault-border shadow-xs">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-vault-cream flex items-center justify-center text-vault-brown border border-vault-border shrink-0">
                      <Smartphone className="w-5 h-5 text-vault-green" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold uppercase tracking-wider text-vault-subtle">
                          Row {idx + 1} • Registered Phone Number
                        </span>
                        <span className="font-mono font-black text-sm px-2.5 py-0.5 rounded-lg bg-vault-cream border border-vault-border text-vault-brown">
                          {phoneNum}
                        </span>
                      </div>
                      <p className="text-xs text-vault-muted font-medium mt-0.5">
                        Linked Accounts: {items.map(it => it.account.name).join(', ')} ({items.length} {items.length === 1 ? 'bank account' : 'bank accounts'})
                      </p>
                    </div>
                  </div>

                  <div className="flex sm:flex-col items-center sm:items-end justify-between border-t sm:border-t-0 pt-2 sm:pt-0 border-vault-border/50">
                    <span className="text-[9px] uppercase font-bold text-vault-subtle tracking-wider">Row Funds Total</span>
                    <span className="text-lg font-black font-mono text-vault-green">
                      {formatCurrency(rowTotal, 'INR')}
                    </span>
                  </div>
                </div>

                {/* Bank Cards Grid Under This Specific Row */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {items.map(it => renderCard(it))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* VIEW 2: Structured Table View with Distinct Registered Phone Number Column */}
      {viewMode === 'table' && (
        <div className="bg-white rounded-3xl border border-vault-border shadow-soft overflow-hidden">
          <div className="p-5 border-b border-vault-border bg-vault-creamLight flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-vault-brown">Accounts Master Ledger</h2>
              <p className="text-xs text-vault-muted">Grouped by registered mobile phone numbers</p>
            </div>
            <span className="text-xs font-mono font-semibold px-2.5 py-1 rounded-full bg-white border border-vault-border text-vault-brown">
              6 Accounts Connected
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-vault-cream/60 border-b border-vault-border text-vault-subtle uppercase text-[10px] font-bold tracking-wider">
                <tr>
                  <th className="py-3 px-4">Bank Name</th>
                  <th className="py-3 px-4 font-mono">Registered Phone Number</th>
                  <th className="py-3 px-4">Nickname</th>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4">Currency</th>
                  <th className="py-3 px-4 text-right">Opening Balance</th>
                  <th className="py-3 px-4 text-right">Available Balance</th>
                  <th className="py-3 px-4 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-vault-border/50">
                {accounts.map(it => {
                  const acc = it.account;
                  const Icon = ICON_MAP[acc.icon] || Landmark;
                  const phoneNo = acc.phoneNumber || acc.accountNumber;
                  return (
                    <tr key={acc.id} className="hover:bg-vault-cream/30 transition-colors">
                      <td className="py-3.5 px-4 font-semibold text-vault-brown">
                        <div className="flex items-center gap-2.5">
                          <div
                            className="w-7 h-7 rounded-lg flex items-center justify-center text-white shrink-0"
                            style={{ backgroundColor: acc.color || '#5A3E2B' }}
                          >
                            <Icon className="w-4 h-4" />
                          </div>
                          <span>{acc.name}</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="font-mono font-bold text-xs px-2 py-0.5 rounded-lg bg-vault-cream border border-vault-border text-vault-brown inline-flex items-center gap-1.5">
                          <Smartphone className="w-3 h-3 text-vault-green" />
                          <span>{phoneNo || '—'}</span>
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-vault-muted font-medium">
                        {acc.nickname || '—'}
                      </td>
                      <td className="py-3.5 px-4 capitalize text-vault-subtle">
                        {acc.type}
                      </td>
                      <td className="py-3.5 px-4 font-mono font-bold text-vault-brown">
                        {acc.currency}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono text-vault-subtle">
                        {formatCurrency(it.openingBalance, acc.currency)}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono font-bold text-vault-brown text-sm">
                        {formatCurrency(it.currentBalance, acc.currency)}
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        <Link
                          href={`/accounts/${acc.id}`}
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-vault-brown hover:text-vault-green"
                        >
                          <span>Statement</span>
                          <ArrowRight className="w-3 h-3" />
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* VIEW 3: Standard Flat Grid */}
      {viewMode === 'grid' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {accounts.map(item => renderCard(item))}
        </div>
      )}

      {/* Account Creation Modal */}
      <QuickActionsModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        defaultTab="account"
        onSuccess={loadAccounts}
      />
    </div>
  );
}
