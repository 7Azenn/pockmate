'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Wallet,
  Coins,
  Banknote,
  Plus,
  Minus,
  ArrowRight,
  TrendingUp,
  TrendingDown,
  RotateCcw,
  CheckCircle2,
  X,
  CreditCard,
  Building2,
  ShieldCheck,
  ChevronRight,
  ArrowDownLeft,
  ArrowUpRight,
} from 'lucide-react';
import { formatCurrency, formatDate } from '@/lib/utils';
import { Currency } from '@/lib/types';

interface CashSectionProps {
  baseCurrency?: Currency;
  onRefresh?: () => void;
}

export function CashSection({ baseCurrency = 'INR', onRefresh }: CashSectionProps) {
  const [cashData, setCashData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<string | null>(null);

  // Modals
  const [countModalOpen, setCountModalOpen] = useState(false);
  const [atmModalOpen, setAtmModalOpen] = useState(false);
  const [spendModalOpen, setSpendModalOpen] = useState(false);

  // Count / Set state
  const [directAmount, setDirectAmount] = useState('');
  const [useDenominations, setUseDenominations] = useState(true);
  const [denom500, setDenom500] = useState(0);
  const [denom200, setDenom200] = useState(0);
  const [denom100, setDenom100] = useState(0);
  const [denom50, setDenom50] = useState(0);
  const [denom20, setDenom20] = useState(0);
  const [denom10, setDenom10] = useState(0);
  const [denomCoins, setDenomCoins] = useState(0);
  const [countNotes, setCountNotes] = useState('');

  // ATM state
  const [atmBankId, setAtmBankId] = useState('');
  const [atmAmount, setAtmAmount] = useState('1000');
  const [atmNotes, setAtmNotes] = useState('');

  // Spend state
  const [spendTitle, setSpendTitle] = useState('');
  const [spendAmount, setSpendAmount] = useState('');
  const [spendCategory, setSpendCategory] = useState('cat-exp-1');
  const [spendNotes, setSpendNotes] = useState('');

  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    loadCashData();
  }, []);

  const loadCashData = async () => {
    try {
      const res = await fetch('/api/cash');
      const json = await res.json();
      if (json.success && json.data) {
        setCashData(json.data);
        if (json.data.bankAccounts?.length > 0 && !atmBankId) {
          setAtmBankId(json.data.bankAccounts[0].id);
        }
      }
    } catch (e) {
      console.error('Failed to load cash data:', e);
    } finally {
      setLoading(false);
    }
  };

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 4000);
  };

  // Calculate total from denominations
  const denomTotal =
    denom500 * 500 +
    denom200 * 200 +
    denom100 * 100 +
    denom50 * 50 +
    denom20 * 20 +
    denom10 * 10 +
    (Number(denomCoins) || 0);

  const activeCountTarget = useDenominations ? denomTotal : Number(directAmount) || 0;

  const handleSaveCount = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const target = useDenominations ? denomTotal : Number(directAmount);
      const res = await fetch('/api/cash', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'reconcile',
          targetBalance: target,
          notes: countNotes.trim(),
          denominations: useDenominations
            ? {
                500: denom500,
                200: denom200,
                100: denom100,
                50: denom50,
                20: denom20,
                10: denom10,
                coins: denomCoins,
              }
            : undefined,
        }),
      });

      const json = await res.json();
      if (json.success) {
        showToast(`Physical cash updated to ₹${target.toLocaleString('en-IN')}`);
        setCountModalOpen(false);
        loadCashData();
        if (onRefresh) onRefresh();
        window.dispatchEvent(new Event('vault-data-updated'));
      } else {
        alert(json.error || 'Failed to update cash');
      }
    } catch (err: any) {
      alert(err.message || 'Error updating cash');
    } finally {
      setSubmitting(false);
    }
  };

  const handleAtmWithdrawal = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch('/api/cash', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'atm_withdrawal',
          fromAccountId: atmBankId,
          amount: Number(atmAmount),
          notes: atmNotes.trim(),
        }),
      });

      const json = await res.json();
      if (json.success) {
        showToast(`Withdrew ₹${Number(atmAmount).toLocaleString('en-IN')} into Cash In Hand!`);
        setAtmModalOpen(false);
        loadCashData();
        if (onRefresh) onRefresh();
        window.dispatchEvent(new Event('vault-data-updated'));
      } else {
        alert(json.error || 'Failed to record ATM withdrawal');
      }
    } catch (err: any) {
      alert(err.message || 'Error recording ATM withdrawal');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSpendCash = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch('/api/cash', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'spend_cash',
          title: spendTitle.trim(),
          amount: Number(spendAmount),
          categoryId: spendCategory,
          notes: spendNotes.trim(),
        }),
      });

      const json = await res.json();
      if (json.success) {
        showToast(`Recorded ₹${Number(spendAmount).toLocaleString('en-IN')} cash expense: "${spendTitle}"`);
        setSpendModalOpen(false);
        setSpendTitle('');
        setSpendAmount('');
        loadCashData();
        if (onRefresh) onRefresh();
        window.dispatchEvent(new Event('vault-data-updated'));
      } else {
        alert(json.error || 'Failed to record cash expense');
      }
    } catch (err: any) {
      alert(err.message || 'Error recording cash expense');
    } finally {
      setSubmitting(false);
    }
  };

  const currentCash = cashData?.currentBalance ?? 1250;
  const recentCashTxs = cashData?.transactions || [];

  return (
    <div className="bg-white rounded-3xl p-4 sm:p-5 border border-vault-border shadow-soft flex flex-col md:flex-row md:items-center justify-between gap-4">
      {/* Toast Alert */}
      {toast && (
        <div className="w-full p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-bold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {/* Left: Compact Icon & Title */}
      <div className="flex items-center gap-3">
        <div className="w-11 h-11 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-sm">
          <Wallet className="w-5 h-5 stroke-[2.2]" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-bold text-vault-brown">Physical Cash In Hand</h3>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 uppercase tracking-wider border border-emerald-200">
              Wallet
            </span>
          </div>
          <p className="text-xs text-vault-muted mt-0.5">
            Physical notes & coins in pocket or hostel room
          </p>
        </div>
      </div>

      {/* Center: Big Balance */}
      <div className="flex items-baseline gap-2 md:px-6 md:border-x md:border-vault-border/60">
        <span className="text-2xl sm:text-3xl font-extrabold font-mono text-emerald-900 tracking-tight">
          {formatCurrency(currentCash, baseCurrency)}
        </span>
        <span className="text-[11px] text-vault-subtle font-medium hidden sm:inline">
          in wallet
        </span>
      </div>

      {/* Right: Quick Actions */}
      <div className="flex items-center flex-wrap gap-2">
        <button
          onClick={() => {
            setDirectAmount(currentCash.toString());
            setCountModalOpen(true);
          }}
          className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-bold transition-all active:scale-95"
          title="Count notes & update current wallet cash"
        >
          <Banknote className="w-3.5 h-3.5 text-emerald-700" />
          <span>Count / Set</span>
        </button>

        <button
          onClick={() => setAtmModalOpen(true)}
          className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-vault-cream hover:bg-vault-cream/80 text-vault-brown border border-vault-border text-xs font-bold transition-all active:scale-95"
          title="Transfer from Bank to Cash In Hand"
        >
          <ArrowDownLeft className="w-3.5 h-3.5 text-vault-green" />
          <span>ATM Withdraw</span>
        </button>

        <button
          onClick={() => setSpendModalOpen(true)}
          className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-vault-brown hover:bg-vault-brown-600 text-white text-xs font-bold shadow-soft transition-all active:scale-95"
          title="Log cash payment"
        >
          <Minus className="w-3.5 h-3.5" />
          <span>Spend Cash</span>
        </button>

        <Link
          href="/accounts/acc-cash"
          className="p-2 rounded-xl text-vault-subtle hover:text-vault-brown hover:bg-vault-cream border border-vault-border/60 transition-colors"
          title="View full cash ledger statement"
        >
          <ChevronRight className="w-4 h-4" />
        </Link>
      </div>

      {/* MODAL 1: COUNT / SET CASH (Interactive Denomination Counter) */}
      {countModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-vault-brown/50 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl p-6 border border-vault-border shadow-dropdown w-full max-w-lg space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-vault-border">
              <div className="flex items-center gap-2">
                <Banknote className="w-5 h-5 text-emerald-600" />
                <h3 className="font-bold text-base text-vault-brown">Count Physical Cash In Hand</h3>
              </div>
              <button onClick={() => setCountModalOpen(false)} className="p-1 text-vault-subtle hover:text-vault-brown">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Switch Mode: Denominations vs Direct Amount */}
            <div className="flex rounded-xl bg-vault-cream p-1 text-xs font-bold text-vault-brown">
              <button
                type="button"
                onClick={() => setUseDenominations(true)}
                className={`flex-1 py-1.5 rounded-lg transition-all ${
                  useDenominations ? 'bg-white shadow-soft text-emerald-800' : 'text-vault-muted'
                }`}
              >
                Denomination Counter (Notes)
              </button>
              <button
                type="button"
                onClick={() => setUseDenominations(false)}
                className={`flex-1 py-1.5 rounded-lg transition-all ${
                  !useDenominations ? 'bg-white shadow-soft text-emerald-800' : 'text-vault-muted'
                }`}
              >
                Direct Rupees Input
              </button>
            </div>

            <form onSubmit={handleSaveCount} className="space-y-4">
              {useDenominations ? (
                <div className="space-y-2.5">
                  <p className="text-xs text-vault-muted">
                    Tap the plus and minus buttons to count your physical notes and coins:
                  </p>

                  {/* 500 */}
                  <div className="flex items-center justify-between p-2 rounded-xl bg-vault-cream/40 border border-vault-border/60">
                    <span className="font-mono font-bold text-xs text-vault-brown w-16">₹500 Note</span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setDenom500(Math.max(0, denom500 - 1))}
                        className="w-7 h-7 rounded-lg bg-white border border-vault-border flex items-center justify-center font-bold text-vault-brown hover:bg-vault-cream"
                      >
                        -
                      </button>
                      <span className="w-8 text-center font-mono font-bold text-xs">{denom500}</span>
                      <button
                        type="button"
                        onClick={() => setDenom500(denom500 + 1)}
                        className="w-7 h-7 rounded-lg bg-emerald-600 text-white flex items-center justify-center font-bold hover:bg-emerald-700"
                      >
                        +
                      </button>
                    </div>
                    <span className="font-mono font-bold text-xs text-emerald-700 w-20 text-right">
                      ₹{(denom500 * 500).toLocaleString('en-IN')}
                    </span>
                  </div>

                  {/* 200 */}
                  <div className="flex items-center justify-between p-2 rounded-xl bg-vault-cream/40 border border-vault-border/60">
                    <span className="font-mono font-bold text-xs text-vault-brown w-16">₹200 Note</span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setDenom200(Math.max(0, denom200 - 1))}
                        className="w-7 h-7 rounded-lg bg-white border border-vault-border flex items-center justify-center font-bold text-vault-brown hover:bg-vault-cream"
                      >
                        -
                      </button>
                      <span className="w-8 text-center font-mono font-bold text-xs">{denom200}</span>
                      <button
                        type="button"
                        onClick={() => setDenom200(denom200 + 1)}
                        className="w-7 h-7 rounded-lg bg-emerald-600 text-white flex items-center justify-center font-bold hover:bg-emerald-700"
                      >
                        +
                      </button>
                    </div>
                    <span className="font-mono font-bold text-xs text-emerald-700 w-20 text-right">
                      ₹{(denom200 * 200).toLocaleString('en-IN')}
                    </span>
                  </div>

                  {/* 100 */}
                  <div className="flex items-center justify-between p-2 rounded-xl bg-vault-cream/40 border border-vault-border/60">
                    <span className="font-mono font-bold text-xs text-vault-brown w-16">₹100 Note</span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setDenom100(Math.max(0, denom100 - 1))}
                        className="w-7 h-7 rounded-lg bg-white border border-vault-border flex items-center justify-center font-bold text-vault-brown hover:bg-vault-cream"
                      >
                        -
                      </button>
                      <span className="w-8 text-center font-mono font-bold text-xs">{denom100}</span>
                      <button
                        type="button"
                        onClick={() => setDenom100(denom100 + 1)}
                        className="w-7 h-7 rounded-lg bg-emerald-600 text-white flex items-center justify-center font-bold hover:bg-emerald-700"
                      >
                        +
                      </button>
                    </div>
                    <span className="font-mono font-bold text-xs text-emerald-700 w-20 text-right">
                      ₹{(denom100 * 100).toLocaleString('en-IN')}
                    </span>
                  </div>

                  {/* 50 */}
                  <div className="flex items-center justify-between p-2 rounded-xl bg-vault-cream/40 border border-vault-border/60">
                    <span className="font-mono font-bold text-xs text-vault-brown w-16">₹50 Note</span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setDenom50(Math.max(0, denom50 - 1))}
                        className="w-7 h-7 rounded-lg bg-white border border-vault-border flex items-center justify-center font-bold text-vault-brown hover:bg-vault-cream"
                      >
                        -
                      </button>
                      <span className="w-8 text-center font-mono font-bold text-xs">{denom50}</span>
                      <button
                        type="button"
                        onClick={() => setDenom50(denom50 + 1)}
                        className="w-7 h-7 rounded-lg bg-emerald-600 text-white flex items-center justify-center font-bold hover:bg-emerald-700"
                      >
                        +
                      </button>
                    </div>
                    <span className="font-mono font-bold text-xs text-emerald-700 w-20 text-right">
                      ₹{(denom50 * 50).toLocaleString('en-IN')}
                    </span>
                  </div>

                  {/* 20 & 10 */}
                  <div className="grid grid-cols-2 gap-2">
                    <div className="flex items-center justify-between p-2 rounded-xl bg-vault-cream/40 border border-vault-border/60">
                      <span className="font-mono font-bold text-xs text-vault-brown">₹20 Note</span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setDenom20(Math.max(0, denom20 - 1))}
                          className="w-6 h-6 rounded bg-white border border-vault-border flex items-center justify-center font-bold text-xs"
                        >
                          -
                        </button>
                        <span className="w-5 text-center font-mono font-bold text-xs">{denom20}</span>
                        <button
                          type="button"
                          onClick={() => setDenom20(denom20 + 1)}
                          className="w-6 h-6 rounded bg-emerald-600 text-white flex items-center justify-center font-bold text-xs"
                        >
                          +
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center justify-between p-2 rounded-xl bg-vault-cream/40 border border-vault-border/60">
                      <span className="font-mono font-bold text-xs text-vault-brown">₹10 Note</span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setDenom10(Math.max(0, denom10 - 1))}
                          className="w-6 h-6 rounded bg-white border border-vault-border flex items-center justify-center font-bold text-xs"
                        >
                          -
                        </button>
                        <span className="w-5 text-center font-mono font-bold text-xs">{denom10}</span>
                        <button
                          type="button"
                          onClick={() => setDenom10(denom10 + 1)}
                          className="w-6 h-6 rounded bg-emerald-600 text-white flex items-center justify-center font-bold text-xs"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Loose Coins */}
                  <div className="flex items-center justify-between p-2.5 rounded-xl bg-vault-cream/40 border border-vault-border/60">
                    <span className="font-bold text-xs text-vault-brown">Loose Coins (Total ₹)</span>
                    <input
                      type="number"
                      min="0"
                      value={denomCoins || ''}
                      onChange={e => setDenomCoins(Number(e.target.value) || 0)}
                      placeholder="0"
                      className="w-24 text-right px-2 py-1 rounded-lg border border-vault-border font-mono text-xs focus:outline-none"
                    />
                  </div>
                </div>
              ) : (
                <div>
                  <label className="block text-xs font-semibold text-vault-brown mb-1">
                    Total Physical Cash in Wallet (₹) *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={directAmount}
                    onChange={e => setDirectAmount(e.target.value)}
                    placeholder="e.g. 850"
                    className="w-full text-lg font-mono font-bold px-3.5 py-2.5 rounded-xl border border-vault-border focus:outline-none"
                  />
                  <p className="text-[11px] text-vault-subtle mt-1">
                    Enter the exact amount of cash physically present in your pocket right now.
                  </p>
                </div>
              )}

              {/* Total Summary Strip */}
              <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-bold text-emerald-800 uppercase tracking-wider block">
                    Calculated Total Cash
                  </span>
                  <span className="text-2xl font-bold font-mono text-emerald-950">
                    {formatCurrency(activeCountTarget, baseCurrency)}
                  </span>
                </div>
                <div className="text-right text-[11px] text-emerald-700">
                  <span>Current: {formatCurrency(currentCash, baseCurrency)}</span>
                  <div className="font-bold">
                    Diff: {activeCountTarget - currentCash >= 0 ? '+' : ''}
                    {formatCurrency(activeCountTarget - currentCash, baseCurrency)}
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-vault-brown mb-1">Notes (Optional)</label>
                <input
                  type="text"
                  value={countNotes}
                  onChange={e => setCountNotes(e.target.value)}
                  placeholder="e.g. Recounted wallet before hostel mess outing"
                  className="w-full text-xs px-3 py-2 rounded-xl border border-vault-border focus:outline-none"
                />
              </div>

              <div className="pt-3 flex items-center justify-end gap-3 border-t border-vault-border">
                <button
                  type="button"
                  onClick={() => setCountModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-vault-muted"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 shadow-soft transition-all active:scale-95 disabled:opacity-50"
                >
                  {submitting ? 'Saving Count...' : `Set Cash to ₹${activeCountTarget.toLocaleString('en-IN')}`}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: ATM WITHDRAWAL */}
      {atmModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-vault-brown/50 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl p-6 border border-vault-border shadow-dropdown w-full max-w-md space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-vault-border">
              <div className="flex items-center gap-2">
                <Building2 className="w-5 h-5 text-vault-green" />
                <h3 className="font-bold text-base text-vault-brown">ATM Cash Withdrawal</h3>
              </div>
              <button onClick={() => setAtmModalOpen(false)} className="p-1 text-vault-subtle hover:text-vault-brown">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAtmWithdrawal} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-vault-brown mb-1">From Bank Account *</label>
                <select
                  value={atmBankId}
                  onChange={e => setAtmBankId(e.target.value)}
                  required
                  className="w-full text-sm px-3 py-2 rounded-xl border border-vault-border focus:outline-none bg-white font-medium"
                >
                  {cashData?.bankAccounts?.map((b: any) => (
                    <option key={b.id} value={b.id}>
                      {b.name} ({b.accountNumber}) — Bal: ₹{b.currentBalance?.toLocaleString('en-IN')}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-vault-brown mb-1">Withdrawal Amount (₹) *</label>
                <input
                  type="number"
                  required
                  value={atmAmount}
                  onChange={e => setAtmAmount(e.target.value)}
                  placeholder="e.g. 1000"
                  className="w-full text-base font-mono font-bold px-3 py-2 rounded-xl border border-vault-border focus:outline-none"
                />

                {/* Quick amount chips */}
                <div className="flex items-center gap-2 mt-2">
                  {[500, 1000, 2000, 3000].map(amt => (
                    <button
                      key={amt}
                      type="button"
                      onClick={() => setAtmAmount(amt.toString())}
                      className="text-xs px-2.5 py-1 rounded-lg bg-vault-cream hover:bg-vault-cream/80 border border-vault-border font-mono font-semibold"
                    >
                      ₹{amt}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-vault-brown mb-1">Notes (Optional)</label>
                <input
                  type="text"
                  value={atmNotes}
                  onChange={e => setAtmNotes(e.target.value)}
                  placeholder="e.g. Campus SBI ATM withdrawal"
                  className="w-full text-xs px-3 py-2 rounded-xl border border-vault-border focus:outline-none"
                />
              </div>

              <div className="p-3 rounded-xl bg-vault-cream/50 border border-vault-border text-[11px] text-vault-muted">
                This transfers money from your bank account to <strong>Cash In Hand</strong> without affecting your overall net worth.
              </div>

              <div className="pt-3 flex items-center justify-end gap-3 border-t border-vault-border">
                <button
                  type="button"
                  onClick={() => setAtmModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-vault-muted"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 rounded-xl bg-vault-brown text-white text-xs font-bold hover:bg-vault-brown-600 shadow-soft"
                >
                  {submitting ? 'Recording...' : 'Add Cash to Wallet'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: SPEND CASH */}
      {spendModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-vault-brown/50 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl p-6 border border-vault-border shadow-dropdown w-full max-w-md space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-vault-border">
              <div className="flex items-center gap-2">
                <Minus className="w-5 h-5 text-vault-orange" />
                <h3 className="font-bold text-base text-vault-brown">Record Cash Expense</h3>
              </div>
              <button onClick={() => setSpendModalOpen(false)} className="p-1 text-vault-subtle hover:text-vault-brown">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSpendCash} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-vault-brown mb-1">What did you spend cash on? *</label>
                <input
                  type="text"
                  required
                  value={spendTitle}
                  onChange={e => setSpendTitle(e.target.value)}
                  placeholder="e.g. Auto Rickshaw, Canteen Chai, Xerox Notes"
                  className="w-full text-sm px-3.5 py-2 rounded-xl border border-vault-border focus:outline-none"
                />

                {/* Quick title suggestions */}
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {['Auto Rickshaw', 'Canteen Tea & Snacks', 'Photocopy / Xerox', 'Bus Ticket', 'Hostel Laundry'].map(
                    item => (
                      <button
                        key={item}
                        type="button"
                        onClick={() => setSpendTitle(item)}
                        className="text-[10px] px-2 py-0.5 rounded-md bg-vault-cream hover:bg-vault-cream/80 border border-vault-border text-vault-brown font-medium"
                      >
                        {item}
                      </button>
                    )
                  )}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-vault-brown mb-1">Amount (₹) *</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={spendAmount}
                  onChange={e => setSpendAmount(e.target.value)}
                  placeholder="0.00"
                  className="w-full text-base font-mono font-bold px-3 py-2 rounded-xl border border-vault-border focus:outline-none"
                />

                <div className="flex items-center gap-2 mt-2">
                  {[20, 30, 50, 100, 200].map(amt => (
                    <button
                      key={amt}
                      type="button"
                      onClick={() => setSpendAmount(amt.toString())}
                      className="text-xs px-2.5 py-1 rounded-lg bg-vault-cream hover:bg-vault-cream/80 border border-vault-border font-mono font-semibold"
                    >
                      ₹{amt}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-vault-brown mb-1">Category</label>
                <select
                  value={spendCategory}
                  onChange={e => setSpendCategory(e.target.value)}
                  className="w-full text-xs px-3 py-2 rounded-xl border border-vault-border focus:outline-none bg-white font-medium"
                >
                  <option value="cat-exp-1">Food & Canteen</option>
                  <option value="cat-exp-3">Commute & Auto / Bus</option>
                  <option value="cat-exp-7">College Supplies & Xerox</option>
                  <option value="cat-exp-5">Snacks & Chai Hangouts</option>
                  <option value="cat-exp-11">Other Expenses</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-vault-brown mb-1">Notes (Optional)</label>
                <input
                  type="text"
                  value={spendNotes}
                  onChange={e => setSpendNotes(e.target.value)}
                  placeholder="e.g. Paid cash to auto driver"
                  className="w-full text-xs px-3 py-2 rounded-xl border border-vault-border focus:outline-none"
                />
              </div>

              <div className="pt-3 flex items-center justify-end gap-3 border-t border-vault-border">
                <button
                  type="button"
                  onClick={() => setSpendModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-vault-muted"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 rounded-xl bg-vault-orange hover:bg-vault-orange/90 text-white text-xs font-bold shadow-soft"
                >
                  {submitting ? 'Recording...' : 'Deduct from Cash'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
