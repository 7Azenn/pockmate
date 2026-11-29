'use client';

import React, { useState, useEffect } from 'react';
import {
  CalendarClock,
  Plus,
  Play,
  Pause,
  Trash2,
  CheckCircle2,
  AlertCircle,
  X,
  Clock,
  ArrowRight,
  TrendingUp,
  TrendingDown,
  Zap,
  ShieldCheck,
  Smartphone,
  Utensils,
  Wallet,
  Check,
  RotateCw,
} from 'lucide-react';
import { formatCurrency, formatDate } from '@/lib/utils';
import { RecurringTransaction, Account, Category } from '@/lib/types';

export default function RecurringPage() {
  const [items, setItems] = useState<RecurringTransaction[]>([]);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [type, setType] = useState<'income' | 'expense' | 'transfer'>('expense');
  const [fromAccountId, setFromAccountId] = useState('');
  const [toAccountId, setToAccountId] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [frequency, setFrequency] = useState<'daily' | 'weekly' | 'monthly' | 'yearly'>('monthly');
  const [startDate, setStartDate] = useState(new Date().toISOString().slice(0, 10));
  const [autoConfirm, setAutoConfirm] = useState(true);
  const [notes, setNotes] = useState('');
  const [modalLoading, setModalLoading] = useState(false);
  const [modalError, setModalError] = useState('');

  // Execution states
  const [executingId, setExecutingId] = useState<string | null>(null);
  const [batchExecuting, setBatchExecuting] = useState(false);
  const [actionMessage, setActionMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  useEffect(() => {
    document.title = 'Auto-Pay & Recurring | POCKMATE';
    loadRecurring();
    loadMeta();
  }, []);

  const loadMeta = async () => {
    try {
      const [accRes, sumRes] = await Promise.all([
        fetch('/api/accounts'),
        fetch('/api/summary'),
      ]);
      const accJson = await accRes.json();
      const sumJson = await sumRes.json();
      if (accJson.success) {
        const active = accJson.data.map((d: any) => d.account);
        setAccounts(active);
        if (active.length > 0) {
          setFromAccountId(active[0].id);
          setToAccountId(active.length > 1 ? active[1].id : active[0].id);
        }
      }
      if (sumJson.success && sumJson.data.categories) {
        setCategories(sumJson.data.categories);
        const expCats = sumJson.data.categories.filter((c: any) => c.type === 'expense');
        if (expCats.length > 0) setCategoryId(expCats[0].id);
      }
    } catch (e) {
      console.error('Failed to load meta:', e);
    }
  };

  const loadRecurring = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/recurring');
      const json = await res.json();
      if (json.success && json.data) {
        setItems(json.data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const showFeedback = (text: string, type: 'success' | 'error' = 'success') => {
    setActionMessage({ text, type });
    setTimeout(() => setActionMessage(null), 5000);
  };

  const handleToggleStatus = async (item: RecurringTransaction) => {
    try {
      const newStatus = item.status === 'active' ? 'paused' : 'active';
      const res = await fetch('/api/recurring', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: item.id, status: newStatus }),
      });
      const json = await res.json();
      if (json.success) {
        loadRecurring();
        showFeedback(`Mandate "${item.title}" ${newStatus === 'active' ? 'resumed' : 'paused'}.`);
      }
    } catch (e) {
      showFeedback('Failed to toggle recurring status', 'error');
    }
  };

  const handleToggleAutoConfirm = async (item: RecurringTransaction) => {
    try {
      const newAuto = !item.autoConfirm;
      const res = await fetch('/api/recurring', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: item.id, autoConfirm: newAuto }),
      });
      const json = await res.json();
      if (json.success) {
        loadRecurring();
        showFeedback(`Auto-pay ${newAuto ? 'enabled' : 'switched to manual confirmation'} for "${item.title}".`);
      }
    } catch (e) {
      showFeedback('Failed to update auto-pay preference', 'error');
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to delete recurring rule "${name}"?`)) return;
    try {
      const res = await fetch(`/api/recurring?id=${id}`, { method: 'DELETE' });
      const json = await res.json();
      if (json.success) {
        loadRecurring();
        showFeedback(`Mandate "${name}" deleted.`);
      }
    } catch (e) {
      showFeedback('Failed to delete mandate', 'error');
    }
  };

  const handleExecuteNow = async (id: string, title: string) => {
    setExecutingId(id);
    try {
      const res = await fetch('/api/recurring/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      });
      const json = await res.json();
      if (json.success) {
        showFeedback(`₹${json.data.transaction.amount} debited for "${title}". Next cycle set to ${json.data.nextOccurrence}.`);
        loadRecurring();
        window.dispatchEvent(new Event('vault-data-updated'));
      } else {
        showFeedback(json.error || 'Failed to execute mandate', 'error');
      }
    } catch (e: any) {
      showFeedback(e.message || 'Failed to execute transaction', 'error');
    } finally {
      setExecutingId(null);
    }
  };

  const handleBatchExecuteDue = async () => {
    if (!confirm('Execute all active Auto-Pay mandates now (Hostel mess fee + mobile recharges)?')) return;
    setBatchExecuting(true);
    try {
      const res = await fetch('/api/recurring/execute-due', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ autoOnly: true }),
      });
      const json = await res.json();
      if (json.success) {
        showFeedback(`Successfully processed ${json.data.count} Auto-Pay mandates totaling ₹${json.data.totalAmount}. Ledger updated!`);
        loadRecurring();
        window.dispatchEvent(new Event('vault-data-updated'));
      } else {
        showFeedback(json.error || 'Batch auto-pay execution failed', 'error');
      }
    } catch (e: any) {
      showFeedback(e.message || 'Execution error', 'error');
    } finally {
      setBatchExecuting(false);
    }
  };

  const handleCreateRecurring = async (e: React.FormEvent) => {
    e.preventDefault();
    setModalLoading(true);
    setModalError('');

    try {
      if (!title.trim() || !amount || Number(amount) <= 0) {
        throw new Error('Please enter a valid title and positive amount');
      }

      const cat = categories.find(c => c.id === categoryId);
      const payload = {
        title: title.trim(),
        amount: Number(amount),
        type,
        fromAccountId: type === 'income' ? null : fromAccountId,
        toAccountId: type === 'expense' ? null : toAccountId,
        categoryId: categoryId || 'cat-custom',
        categoryName: cat?.name || 'Recurring Mandate',
        frequency,
        startDate,
        autoConfirm,
        notes,
      };

      const res = await fetch('/api/recurring', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const json = await res.json();
      if (!json.success) throw new Error(json.error);

      setModalOpen(false);
      setTitle('');
      setAmount('');
      setNotes('');
      setAutoConfirm(true);
      showFeedback(`Mandate "${payload.title}" created successfully!`);
      loadRecurring();
    } catch (err: any) {
      setModalError(err.message || 'Failed to create recurring rule');
    } finally {
      setModalLoading(false);
    }
  };

  // Metrics calculation
  const activeMandates = items.filter(i => i.status === 'active');
  const totalMonthlyAutoDebits = activeMandates
    .filter(i => i.type === 'expense' && i.frequency === 'monthly')
    .reduce((acc, curr) => acc + curr.amount, 0);

  const monthlyPocketMoney = activeMandates
    .filter(i => i.type === 'income' && i.frequency === 'monthly')
    .reduce((acc, curr) => acc + curr.amount, 0);

  const remainingDiscretionary = monthlyPocketMoney > 0 ? monthlyPocketMoney - totalMonthlyAutoDebits : 0;
  const autoDebitMandatesCount = activeMandates.filter(i => i.autoConfirm && i.type === 'expense').length;

  if (loading) {
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center space-y-3">
        <div className="w-10 h-10 border-4 border-vault-brown border-t-vault-green rounded-full animate-spin" />
        <p className="text-xs font-semibold text-vault-muted uppercase tracking-wider">
          Loading Auto-Pay Mandates & Schedules...
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Toast Notification Banner */}
      {actionMessage && (
        <div
          className={`p-4 rounded-2xl border flex items-center justify-between gap-3 animate-fade-in ${
            actionMessage.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : 'bg-red-50 border-red-200 text-red-900'
          }`}
        >
          <div className="flex items-center gap-2.5">
            {actionMessage.type === 'success' ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            ) : (
              <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />
            )}
            <p className="text-xs font-bold">{actionMessage.text}</p>
          </div>
          <button
            onClick={() => setActionMessage(null)}
            className="text-xs opacity-70 hover:opacity-100 p-1"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold text-vault-brown">Auto-Pay, EMI & Mandates</h1>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-vault-green/20 text-vault-green-700 uppercase tracking-wider border border-vault-green/30">
              UPI Auto-Pay Active
            </span>
          </div>
          <p className="text-xs text-vault-muted mt-1">
            Automated monthly commitments for hostel mess fee, SIM 1 & SIM 2 mobile recharges, and pocket money tracking
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={handleBatchExecuteDue}
            disabled={batchExecuting || autoDebitMandatesCount === 0}
            className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-vault-brown hover:bg-vault-brown-600 text-white text-xs font-semibold shadow-soft transition-all active:scale-95 disabled:opacity-50"
            title="Execute active auto-pay mandates now"
          >
            <Zap className={`w-3.5 h-3.5 text-vault-cream ${batchExecuting ? 'animate-pulse' : ''}`} />
            <span>{batchExecuting ? 'Processing...' : `Run Due Auto-Pay (₹${totalMonthlyAutoDebits.toLocaleString('en-IN')})`}</span>
          </button>

          <button
            onClick={() => setModalOpen(true)}
            className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-vault-green hover:bg-vault-green-600 text-white text-xs font-semibold shadow-soft transition-all active:scale-95"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>New Mandate</span>
          </button>
        </div>
      </div>

      {/* Auto-Pay Summary Analytics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-3xl p-5 border border-vault-border shadow-soft flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-vault-muted uppercase tracking-wider">Monthly Auto-Debits</span>
            <div className="w-8 h-8 rounded-xl bg-vault-orange/15 text-vault-orange flex items-center justify-center">
              <Zap className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-bold font-mono text-vault-orange">
              {formatCurrency(totalMonthlyAutoDebits, 'INR')}
            </div>
            <p className="text-[11px] text-vault-muted mt-1">
              Mess (₹3,300) + Recharges (₹349+₹349)
            </p>
          </div>
        </div>

        <div className="bg-white rounded-3xl p-5 border border-vault-border shadow-soft flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-vault-muted uppercase tracking-wider">Active Mandates</span>
            <div className="w-8 h-8 rounded-xl bg-vault-green/20 text-vault-green flex items-center justify-center">
              <ShieldCheck className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-bold font-mono text-vault-brown">
              {autoDebitMandatesCount} Mandates
            </div>
            <p className="text-[11px] text-emerald-600 font-semibold mt-1 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              100% Scheduled on Cycle
            </p>
          </div>
        </div>

        <div className="bg-white rounded-3xl p-5 border border-vault-border shadow-soft flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-vault-muted uppercase tracking-wider">Parents Pocket Inflow</span>
            <div className="w-8 h-8 rounded-xl bg-vault-green/20 text-vault-green flex items-center justify-center">
              <Wallet className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-bold font-mono text-vault-green">
              {formatCurrency(monthlyPocketMoney, 'INR')}
            </div>
            <p className="text-[11px] text-vault-muted mt-1">
              Credited to Kotak (******0602)
            </p>
          </div>
        </div>

        <div className="bg-white rounded-3xl p-5 border border-vault-border shadow-soft flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-vault-muted uppercase tracking-wider">Discretionary Remaining</span>
            <div className="w-8 h-8 rounded-xl bg-vault-brown/10 text-vault-brown flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-bold font-mono text-vault-brown">
              {formatCurrency(remainingDiscretionary, 'INR')}
            </div>
            <p className="text-[11px] text-vault-muted mt-1">
              After mandatory mess & recharge deductions
            </p>
          </div>
        </div>
      </div>

      {/* Rules & Mandates Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
        {items.map(item => {
          const isIncome = item.type === 'income';
          const isExpense = item.type === 'expense';
          const isPaused = item.status === 'paused';
          const fromAcc = accounts.find(a => a.id === item.fromAccountId);
          const toAcc = accounts.find(a => a.id === item.toAccountId);
          const isMess = item.id === 'rec-mess';
          const isRecharge = item.id.includes('recharge');

          return (
            <div
              key={item.id}
              className={`bg-white rounded-3xl p-6 border shadow-soft flex flex-col justify-between transition-all ${
                isPaused
                  ? 'opacity-65 border-dashed border-vault-border bg-vault-cream/20'
                  : 'border-vault-border hover:shadow-card'
              }`}
            >
              <div>
                {/* Header row */}
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-11 h-11 rounded-2xl flex items-center justify-center ${
                        isIncome
                          ? 'bg-vault-green/20 text-vault-green-700'
                          : isMess
                          ? 'bg-amber-100 text-amber-800'
                          : isRecharge
                          ? 'bg-blue-100 text-blue-800'
                          : 'bg-vault-orange/15 text-vault-orange'
                      }`}
                    >
                      {isIncome ? (
                        <Wallet className="w-5 h-5" />
                      ) : isMess ? (
                        <Utensils className="w-5 h-5" />
                      ) : isRecharge ? (
                        <Smartphone className="w-5 h-5" />
                      ) : (
                        <Zap className="w-5 h-5" />
                      )}
                    </div>
                    <div>
                      <h3 className="font-bold text-sm text-vault-brown">{item.title}</h3>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-[11px] text-vault-muted capitalize font-medium">
                          {item.frequency} schedule
                        </span>
                        <span className="text-vault-border">•</span>
                        <span className="text-[11px] text-vault-subtle font-medium">
                          {item.categoryName}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-1.5">
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                        isPaused
                          ? 'bg-gray-100 text-gray-600'
                          : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                      }`}
                    >
                      {item.status}
                    </span>

                    {item.autoConfirm ? (
                      <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1 uppercase tracking-wider">
                        <Zap className="w-2.5 h-2.5" /> Auto-Pay On
                      </span>
                    ) : (
                      <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 flex items-center gap-1 uppercase tracking-wider">
                        Manual Confirm
                      </span>
                    )}
                  </div>
                </div>

                {/* Amount and Account Card */}
                <div className="p-4 rounded-2xl bg-vault-cream/40 border border-vault-border/80 mb-4">
                  <div className="flex items-baseline justify-between">
                    <div>
                      <span className="text-[10px] text-vault-subtle block uppercase font-bold tracking-wider">
                        {isIncome ? 'Scheduled Credit' : 'Monthly Auto-Debit'}
                      </span>
                      <span
                        className={`text-2xl font-bold font-mono tracking-tight ${
                          isIncome ? 'text-vault-green' : 'text-vault-orange'
                        }`}
                      >
                        {isIncome ? '+' : '-'}{formatCurrency(item.amount, 'INR')}
                      </span>
                    </div>

                    <div className="text-right">
                      <span className="text-[10px] text-vault-subtle block uppercase font-bold tracking-wider">
                        Next Due Cycle
                      </span>
                      <span className="text-xs font-mono font-bold text-vault-brown">
                        {formatDate(item.nextOccurrence)}
                      </span>
                    </div>
                  </div>

                  <div className="mt-3 pt-2.5 border-t border-vault-border/60 flex items-center justify-between text-xs">
                    <span className="text-vault-muted font-medium">
                      {isIncome ? 'Credited to account:' : 'Deducted from account:'}
                    </span>
                    <span className="font-semibold text-vault-brown bg-white px-2.5 py-1 rounded-lg border border-vault-border/70 text-[11px]">
                      {isIncome ? (
                        toAcc ? `${toAcc.name} (${toAcc.accountNumber})` : 'Primary Bank'
                      ) : (
                        fromAcc ? `${fromAcc.name} (${fromAcc.accountNumber})` : 'Assigned Bank'
                      )}
                    </span>
                  </div>
                </div>

                {/* Details & Notes */}
                <div className="space-y-1.5 text-xs text-vault-muted mb-4">
                  {item.notes && (
                    <div className="p-2.5 rounded-xl bg-vault-cream/30 border border-vault-border/40 text-[11px] text-vault-brown font-medium">
                      "{item.notes}"
                    </div>
                  )}
                  {item.lastExecuted && (
                    <p className="text-[10px] text-vault-subtle">
                      Last recorded on: {formatDate(item.lastExecuted)}
                    </p>
                  )}
                </div>
              </div>

              {/* Bottom Actions */}
              <div className="pt-3 border-t border-vault-border flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => handleToggleAutoConfirm(item)}
                    className="p-1.5 rounded-xl text-vault-muted hover:text-vault-brown hover:bg-vault-cream transition-colors text-xs flex items-center gap-1"
                    title={item.autoConfirm ? 'Disable Auto-Pay (Require manual click)' : 'Enable 1-Click Auto-Pay'}
                  >
                    <Zap className={`w-3.5 h-3.5 ${item.autoConfirm ? 'text-emerald-600 fill-emerald-600' : 'text-vault-subtle'}`} />
                    <span className="text-[11px] font-medium">{item.autoConfirm ? 'Auto-Pay' : 'Manual'}</span>
                  </button>

                  <button
                    onClick={() => handleToggleStatus(item)}
                    className="p-1.5 rounded-xl text-vault-muted hover:text-vault-brown hover:bg-vault-cream transition-colors text-xs flex items-center gap-1"
                    title={isPaused ? 'Resume schedule' : 'Pause schedule'}
                  >
                    {isPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
                    <span className="text-[11px] font-medium">{isPaused ? 'Resume' : 'Pause'}</span>
                  </button>

                  <button
                    onClick={() => handleDelete(item.id, item.title)}
                    className="p-1.5 rounded-xl text-vault-subtle hover:text-red-600 hover:bg-red-50 transition-colors"
                    title="Delete mandate"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <button
                  onClick={() => handleExecuteNow(item.id, item.title)}
                  disabled={executingId === item.id || isPaused}
                  className="px-3.5 py-1.5 rounded-xl bg-vault-brown hover:bg-vault-brown-600 text-white text-xs font-semibold shadow-soft transition-all active:scale-95 disabled:opacity-50 flex items-center gap-1.5"
                >
                  <RotateCw className={`w-3 h-3 ${executingId === item.id ? 'animate-spin' : ''}`} />
                  <span>{executingId === item.id ? 'Processing...' : isIncome ? 'Record Deposit' : 'Auto-Debit Now'}</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Student Mandate Explainer Box */}
      <div className="p-6 rounded-3xl bg-white border border-vault-border shadow-soft">
        <h3 className="text-sm font-bold text-vault-brown mb-2 flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-vault-green" />
          How POCKMATE Auto-Pay & Mandates Protect Your Student Budget
        </h3>
        <p className="text-xs text-vault-muted leading-relaxed">
          As a student receiving monthly pocket money from parents, your two biggest recurring fixed commitments are
          your <strong>Hostel Mess Fee (₹3,300)</strong> and your <strong>dual SIM mobile recharges (₹349 + ₹349)</strong>.
          POCKMATE routes the mess fee directly from your Kotak account, and draws mobile recharges from your Jio and Airtel
          accounts respectively. Clicking <strong>"Run Due Auto-Pay"</strong> deducts these exact amounts from the respective bank ledgers,
          advances the schedule by one month, and logs an audited transaction with full transparency.
        </p>
      </div>

      {/* Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-vault-brown/50 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl p-6 border border-vault-border shadow-dropdown w-full max-w-md space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-vault-border">
              <h3 className="font-bold text-base text-vault-brown">Create Recurring Mandate</h3>
              <button onClick={() => setModalOpen(false)} className="p-1 text-vault-subtle hover:text-vault-brown">
                <X className="w-5 h-5" />
              </button>
            </div>

            {modalError && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
                {modalError}
              </div>
            )}

            <form onSubmit={handleCreateRecurring} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-vault-brown mb-1">Title *</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  placeholder="e.g. Hostel Mess Fee, Gym, Spotify Student, Room Rent"
                  className="w-full text-sm px-3.5 py-2 rounded-xl border border-vault-border focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-vault-brown mb-1">Amount (₹) *</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={amount}
                    onChange={e => setAmount(e.target.value)}
                    placeholder="0.00"
                    className="w-full text-sm px-3.5 py-2 rounded-xl border border-vault-border focus:outline-none font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-vault-brown mb-1">Frequency *</label>
                  <select
                    value={frequency}
                    onChange={e => setFrequency(e.target.value as any)}
                    className="w-full text-sm px-3 py-2 rounded-xl border border-vault-border focus:outline-none bg-white font-medium"
                  >
                    <option value="monthly">Monthly</option>
                    <option value="weekly">Weekly</option>
                    <option value="daily">Daily</option>
                    <option value="yearly">Yearly</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-vault-brown mb-1">Type *</label>
                  <select
                    value={type}
                    onChange={e => setType(e.target.value as any)}
                    className="w-full text-sm px-3 py-2 rounded-xl border border-vault-border focus:outline-none bg-white font-medium"
                  >
                    <option value="expense">Expense (Auto-Debit)</option>
                    <option value="income">Income (Deposit)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-vault-brown mb-1">
                    {type === 'income' ? 'Deposit To Account' : 'Debit From Bank'}
                  </label>
                  <select
                    value={type === 'income' ? toAccountId : fromAccountId}
                    onChange={e => (type === 'income' ? setToAccountId(e.target.value) : setFromAccountId(e.target.value))}
                    className="w-full text-sm px-3 py-2 rounded-xl border border-vault-border focus:outline-none bg-white"
                  >
                    {accounts.map(a => (
                      <option key={a.id} value={a.id}>
                        {a.name} ({a.accountNumber})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-vault-brown mb-1">Category</label>
                  <select
                    value={categoryId}
                    onChange={e => setCategoryId(e.target.value)}
                    className="w-full text-sm px-3 py-2 rounded-xl border border-vault-border focus:outline-none bg-white"
                  >
                    {categories.map(c => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-vault-brown mb-1">Next Occurrence *</label>
                  <input
                    type="date"
                    required
                    value={startDate}
                    onChange={e => setStartDate(e.target.value)}
                    className="w-full text-sm px-3.5 py-2 rounded-xl border border-vault-border focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-vault-brown mb-1">Notes (Optional)</label>
                <input
                  type="text"
                  value={notes}
                  onChange={e => setNotes(e.target.value)}
                  placeholder="e.g. SIM 1 recharge, campus mess coupon"
                  className="w-full text-sm px-3.5 py-2 rounded-xl border border-vault-border focus:outline-none"
                />
              </div>

              <div className="pt-2">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={autoConfirm}
                    onChange={e => setAutoConfirm(e.target.checked)}
                    className="w-4 h-4 text-vault-green rounded border-vault-border focus:ring-0"
                  />
                  <span className="text-xs font-semibold text-vault-brown">
                    Enable UPI Auto-Pay Mandate (Batch executable)
                  </span>
                </label>
              </div>

              <div className="pt-3 flex items-center justify-end gap-3 border-t border-vault-border">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-vault-muted"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={modalLoading}
                  className="px-5 py-2 rounded-xl bg-vault-brown text-white text-xs font-semibold hover:bg-vault-brown-600 shadow-soft"
                >
                  {modalLoading ? 'Scheduling...' : 'Save Mandate'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
