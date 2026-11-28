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
  const [notes, setNotes] = useState('');
  const [modalLoading, setModalLoading] = useState(false);
  const [modalError, setModalError] = useState('');

  // Execute confirmation
  const [executingId, setExecutingId] = useState<string | null>(null);

  useEffect(() => {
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
      // ignore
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

  const handleToggleStatus = async (item: RecurringTransaction) => {
    try {
      const newStatus = item.status === 'active' ? 'paused' : 'active';
      const res = await fetch('/api/recurring', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: item.id, status: newStatus }),
      });
      const json = await res.json();
      if (json.success) loadRecurring();
    } catch (e) {
      alert('Failed to toggle recurring status');
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to delete recurring rule "${name}"?`)) return;
    try {
      const res = await fetch(`/api/recurring?id=${id}`, { method: 'DELETE' });
      const json = await res.json();
      if (json.success) loadRecurring();
    } catch (e) {
      alert('Failed to delete');
    }
  };

  const handleExecuteNow = async (id: string) => {
    setExecutingId(id);
    try {
      const res = await fetch('/api/recurring/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      });
      const json = await res.json();
      if (json.success) {
        alert('Occurrence successfully reviewed and posted to ledger!');
        loadRecurring();
        window.dispatchEvent(new Event('vault-data-updated'));
      } else {
        alert(json.error);
      }
    } catch (e: any) {
      alert(e.message || 'Failed to execute transaction');
    } finally {
      setExecutingId(null);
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
        categoryName: cat?.name || 'General',
        frequency,
        startDate,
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
      loadRecurring();
    } catch (err: any) {
      setModalError(err.message || 'Failed to create recurring rule');
    } finally {
      setModalLoading(false);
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
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-vault-brown">Recurring Transactions & Schedules</h1>
          <p className="text-xs text-vault-muted mt-1">
            Automate monthly subscriptions, salary deposits, and loan reminders with explicit confirmation safety
          </p>
        </div>

        <button
          onClick={() => setModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-vault-green hover:bg-vault-green-600 text-white text-xs font-semibold shadow-soft transition-all active:scale-95"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
          <span>New Recurring Schedule</span>
        </button>
      </div>

      {/* Rules Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {items.map(item => {
          const isIncome = item.type === 'income';
          const isExpense = item.type === 'expense';
          const isPaused = item.status === 'paused';
          const fromAcc = accounts.find(a => a.id === item.fromAccountId);
          const toAcc = accounts.find(a => a.id === item.toAccountId);

          return (
            <div
              key={item.id}
              className={`bg-white rounded-3xl p-6 border shadow-soft flex flex-col justify-between transition-all ${
                isPaused ? 'opacity-60 border-dashed border-vault-border' : 'border-vault-border hover:shadow-card'
              }`}
            >
              <div>
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2.5">
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                        isIncome
                          ? 'bg-vault-green/20 text-vault-green-700'
                          : 'bg-vault-orange/15 text-vault-orange'
                      }`}
                    >
                      {isIncome ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                    </div>
                    <div>
                      <h3 className="font-bold text-sm text-vault-brown">{item.title}</h3>
                      <p className="text-[11px] text-vault-muted capitalize font-medium">{item.frequency} schedule</p>
                    </div>
                  </div>

                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                      isPaused ? 'bg-gray-100 text-gray-600' : 'bg-emerald-100 text-emerald-800'
                    }`}
                  >
                    {item.status}
                  </span>
                </div>

                <div className="p-3.5 rounded-2xl bg-vault-cream/50 border border-vault-border/60 mb-4">
                  <span className="text-[10px] text-vault-subtle block uppercase tracking-wider">Scheduled Amount</span>
                  <span className={`text-xl font-bold font-mono ${isIncome ? 'text-vault-green' : 'text-vault-orange'}`}>
                    {isIncome ? '+' : '-'}{formatCurrency(item.amount, 'INR')}
                  </span>
                  <span className="text-[10px] text-vault-muted block mt-1">
                    {isIncome ? `Deposits to: ${toAcc?.name || 'Account'}` : `Debits from: ${fromAcc?.name || 'Account'}`}
                  </span>
                </div>

                <div className="space-y-1.5 text-xs text-vault-muted mb-4">
                  <div className="flex items-center justify-between">
                    <span className="text-vault-subtle">Category:</span>
                    <span className="font-semibold text-vault-brown">{item.categoryName}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-vault-subtle">Next Due Occurrence:</span>
                    <span className="font-mono font-bold text-vault-brown">{formatDate(item.nextOccurrence)}</span>
                  </div>
                  {item.notes && (
                    <p className="text-[11px] text-vault-subtle italic pt-1">
                      "{item.notes}"
                    </p>
                  )}
                </div>
              </div>

              {/* Bottom Actions */}
              <div className="pt-3 border-t border-vault-border flex items-center justify-between">
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => handleToggleStatus(item)}
                    className="p-1.5 rounded-xl text-vault-muted hover:text-vault-brown hover:bg-vault-cream transition-colors text-xs flex items-center gap-1"
                    title={isPaused ? 'Resume schedule' : 'Pause schedule'}
                  >
                    {isPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
                    <span>{isPaused ? 'Resume' : 'Pause'}</span>
                  </button>

                  <button
                    onClick={() => handleDelete(item.id, item.title)}
                    className="p-1.5 rounded-xl text-vault-subtle hover:text-red-600 hover:bg-red-50 transition-colors"
                    title="Delete schedule"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <button
                  onClick={() => handleExecuteNow(item.id)}
                  disabled={executingId === item.id}
                  className="px-3 py-1.5 rounded-xl bg-vault-brown hover:bg-vault-brown-600 text-white text-xs font-semibold shadow-soft transition-all active:scale-95 disabled:opacity-50"
                >
                  {executingId === item.id ? 'Recording...' : 'Record Now'}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-vault-brown/50 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl p-6 border border-vault-border shadow-dropdown w-full max-w-md space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-vault-border">
              <h3 className="font-bold text-base text-vault-brown">Create Recurring Transaction</h3>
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
                  placeholder="e.g. Netflix, Spotify, Gym, Monthly Rent"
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
                    <option value="daily">Daily</option>
                    <option value="weekly">Weekly</option>
                    <option value="monthly">Monthly</option>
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
                    <option value="expense">Expense</option>
                    <option value="income">Income</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-vault-brown mb-1">
                    {type === 'income' ? 'Deposit To' : 'Pay From'}
                  </label>
                  <select
                    value={type === 'income' ? toAccountId : fromAccountId}
                    onChange={e => type === 'income' ? setToAccountId(e.target.value) : setFromAccountId(e.target.value)}
                    className="w-full text-sm px-3 py-2 rounded-xl border border-vault-border focus:outline-none bg-white"
                  >
                    {accounts.map(a => (
                      <option key={a.id} value={a.id}>
                        {a.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-vault-brown mb-1">First Scheduled Occurrence *</label>
                <input
                  type="date"
                  required
                  value={startDate}
                  onChange={e => setStartDate(e.target.value)}
                  className="w-full text-sm px-3.5 py-2 rounded-xl border border-vault-border focus:outline-none"
                />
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
                  {modalLoading ? 'Scheduling...' : 'Save Schedule'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
