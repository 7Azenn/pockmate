'use client';

import React, { useState, useEffect } from 'react';
import {
  ArrowLeftRight,
  HandCoins,
  Plus,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Calendar,
  Wallet,
} from 'lucide-react';
import { Transaction, Account } from '@/lib/types';
import { formatCurrency, formatDateTime } from '@/lib/utils';
import { QuickActionsModal } from '@/components/layout/QuickActionsModal';

export default function TransfersPage() {
  const [transfers, setTransfers] = useState<Transaction[]>([]);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [loading, setLoading] = useState(true);
  const [quickModalOpen, setQuickModalOpen] = useState(false);
  const [defaultTab, setDefaultTab] = useState<'transfer' | 'advance'>('transfer');

  useEffect(() => {
    document.title = 'Transfers & Advances | POCKMATE';
    loadData();
    window.addEventListener('vault-data-updated', loadData);
    return () => window.removeEventListener('vault-data-updated', loadData);
  }, []);

  const loadData = async () => {
    try {
      const [txRes, accRes] = await Promise.all([
        fetch('/api/transfers'),
        fetch('/api/accounts'),
      ]);
      const txJson = await txRes.json();
      const accJson = await accRes.json();

      if (txJson.success) setTransfers(txJson.data || []);
      if (accJson.success) setAccounts(accJson.data.map((d: any) => d.account));
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const normalTransfers = transfers.filter(t => t.type === 'transfer');
  const advances = transfers.filter(t => t.type === 'advance');

  const totalTransferVolume = transfers.reduce((sum, t) => sum + t.amount, 0);

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-vault-brown">Internal Transfer Manager</h1>
          <p className="text-xs text-vault-muted mt-1">
            Move liquidity between your accounts with zero ledger leakage into income or expenses
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => { setDefaultTab('transfer'); setQuickModalOpen(true); }}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-vault-brown hover:bg-vault-brown-600 text-white text-xs font-semibold shadow-soft transition-all active:scale-95"
          >
            <ArrowLeftRight className="w-4 h-4 text-vault-green" />
            <span>Normal Transfer</span>
          </button>

          <button
            onClick={() => { setDefaultTab('advance'); setQuickModalOpen(true); }}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-vault-orange hover:bg-vault-orange-600 text-white text-xs font-semibold shadow-soft transition-all active:scale-95"
          >
            <HandCoins className="w-4 h-4" />
            <span>Record Repayable Advance</span>
          </button>
        </div>
      </div>

      {/* Rules Information Banner */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white rounded-3xl p-5 border border-vault-border shadow-soft">
          <div className="flex items-center gap-2.5 mb-2">
            <div className="w-8 h-8 rounded-xl bg-vault-green/20 text-vault-green flex items-center justify-center">
              <ArrowLeftRight className="w-4 h-4 text-vault-green-700" />
            </div>
            <h3 className="font-bold text-sm text-vault-brown">Normal Internal Transfers</h3>
          </div>
          <p className="text-xs text-vault-muted leading-relaxed">
            Moves money from Account A to Account B. Balances update atomically. Does <span className="font-bold text-vault-brown">NOT</span> count as an expense or income, maintaining exact net worth neutrality.
          </p>
        </div>

        <div className="bg-white rounded-3xl p-5 border border-vault-border shadow-soft">
          <div className="flex items-center gap-2.5 mb-2">
            <div className="w-8 h-8 rounded-xl bg-vault-orange/15 text-vault-orange flex items-center justify-center">
              <HandCoins className="w-4 h-4" />
            </div>
            <h3 className="font-bold text-sm text-vault-brown">Repayable Advances</h3>
          </div>
          <p className="text-xs text-vault-muted leading-relaxed">
            Moves money between accounts and simultaneously creates an outstanding repayment obligation owed to the source bank. Visible in the dedicated Repayment Manager.
          </p>
        </div>
      </div>

      {/* Transfers Audit Table */}
      <div className="bg-white rounded-3xl p-6 border border-vault-border shadow-soft space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-vault-brown">Transfers & Advances History</h2>
            <p className="text-xs text-vault-muted">
              {transfers.length} recorded internal movements (Total volume: {formatCurrency(totalTransferVolume, 'INR')})
            </p>
          </div>
        </div>

        {loading ? (
          <div className="py-16 text-center text-xs text-vault-subtle">Loading transfer ledger...</div>
        ) : transfers.length === 0 ? (
          <div className="py-16 text-center text-xs text-vault-subtle">
            No internal transfers recorded yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-vault-creamLight border-b border-vault-border text-vault-subtle uppercase text-[10px] tracking-wider">
                <tr>
                  <th className="py-3 px-4">Date & Time</th>
                  <th className="py-3 px-4">Description</th>
                  <th className="py-3 px-4">Transfer Route</th>
                  <th className="py-3 px-4">Classification</th>
                  <th className="py-3 px-4 text-right">Amount</th>
                  <th className="py-3 px-4 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-vault-border/50">
                {transfers.map(t => {
                  const fromAcc = accounts.find(a => a.id === t.fromAccountId);
                  const toAcc = accounts.find(a => a.id === t.toAccountId);
                  const isAdvance = t.type === 'advance';

                  return (
                    <tr key={t.id} className="hover:bg-vault-cream/30 transition-colors">
                      <td className="py-3.5 px-4 font-mono text-vault-muted whitespace-nowrap">
                        {formatDateTime(t.date, t.time)}
                      </td>

                      <td className="py-3.5 px-4 font-semibold text-vault-brown">
                        {t.title}
                        {t.notes && <p className="text-[11px] text-vault-subtle font-normal">{t.notes}</p>}
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-1.5 text-xs font-semibold text-vault-brown">
                          <span className="px-2 py-0.5 rounded bg-vault-cream border border-vault-border/60">
                            {fromAcc?.name || 'Bank A'}
                          </span>
                          <ArrowRight className="w-3.5 h-3.5 text-vault-green" />
                          <span className="px-2 py-0.5 rounded bg-vault-cream border border-vault-border/60">
                            {toAcc?.name || 'Bank B'}
                          </span>
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                          isAdvance
                            ? 'bg-vault-orange/15 text-vault-orange border border-vault-orange/20'
                            : 'bg-vault-cream text-vault-brown border border-vault-border'
                        }`}>
                          {isAdvance ? 'Advance — Repayable' : 'Internal Transfer'}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 text-right font-mono font-bold text-sm text-vault-brown whitespace-nowrap">
                        {formatCurrency(t.amount, (fromAcc?.currency as any) || 'INR')}
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold text-[11px]">
                          <CheckCircle2 className="w-3 h-3" />
                          <span>Balanced</span>
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <QuickActionsModal
        isOpen={quickModalOpen}
        onClose={() => setQuickModalOpen(false)}
        defaultTab={defaultTab}
        onSuccess={loadData}
      />
    </div>
  );
}
