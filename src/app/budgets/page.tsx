'use client';

import React, { useState, useEffect } from 'react';
import {
  Target,
  Plus,
  AlertTriangle,
  CheckCircle2,
  AlertCircle,
  X,
  TrendingDown,
  Edit,
} from 'lucide-react';
import { formatCurrency } from '@/lib/utils';
import { Budget, Category } from '@/lib/types';
import { motion } from 'framer-motion';
import { staggerContainer, fadeInUp, subtleCardHover } from '@/lib/animations';
import { AnimatedProgressBar } from '@/components/common/AnimatedProgressBar';

export default function BudgetsPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [month, setMonth] = useState(new Date().toISOString().slice(0, 7));

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedCatId, setSelectedCatId] = useState('');
  const [budgetLimit, setBudgetLimit] = useState('');
  const [modalLoading, setModalLoading] = useState(false);
  const [modalError, setModalError] = useState('');

  useEffect(() => {
    document.title = 'Monthly Budgets | POCKMATE';
    loadBudgets();
  }, [month]);

  const loadBudgets = async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/budgets?month=${month}`);
      const json = await res.json();
      if (json.success && json.data) {
        setData(json.data);
        if (json.data.categories?.length > 0 && !selectedCatId) {
          setSelectedCatId(json.data.categories[0].id);
        }
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveBudget = async (e: React.FormEvent) => {
    e.preventDefault();
    setModalLoading(true);
    setModalError('');

    try {
      if (!budgetLimit || Number(budgetLimit) <= 0) {
        throw new Error('Please enter a positive budget limit');
      }

      const res = await fetch('/api/budgets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          categoryId: selectedCatId,
          budgetLimit: Number(budgetLimit),
          month,
        }),
      });

      const json = await res.json();
      if (!json.success) throw new Error(json.error);

      setModalOpen(false);
      setBudgetLimit('');
      loadBudgets();
    } catch (err: any) {
      setModalError(err.message || 'Failed to save budget');
    } finally {
      setModalLoading(false);
    }
  };

  const openEdit = (categoryId: string, currentLimit: number) => {
    setSelectedCatId(categoryId);
    setBudgetLimit(String(currentLimit));
    setModalOpen(true);
  };

  if (loading || !data) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-vault-brown border-t-vault-green rounded-full animate-spin" />
      </div>
    );
  }

  const { budgets, totalBudgetLimit, totalSpentInBudgeted, overallPercentage, categories } = data;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-vault-brown">Monthly Budget Management</h1>
          <p className="text-xs text-vault-muted mt-1">
            Set category limits, monitor real-time utilization, and receive warnings at 75%, 90%, and 100% caps
          </p>
        </div>

        <div className="flex items-center gap-3">
          <input
            type="month"
            value={month}
            onChange={e => setMonth(e.target.value)}
            className="text-xs bg-white text-vault-brown px-3 py-2 rounded-xl border border-vault-border shadow-soft font-semibold focus:outline-none"
          />

          <button
            onClick={() => { setBudgetLimit(''); setModalOpen(true); }}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-vault-green hover:bg-vault-green-600 text-white text-xs font-semibold shadow-soft transition-all active:scale-95"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>Set Category Budget</span>
          </button>
        </div>
      </div>

      {/* Overall Budget Utilization Progress */}
      <div className="bg-white rounded-3xl p-6 border border-vault-border shadow-soft space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-vault-brown">Total Budget Utilization ({month})</h2>
            <p className="text-xs text-vault-muted">
              Spent {formatCurrency(totalSpentInBudgeted, 'INR')} of total {formatCurrency(totalBudgetLimit, 'INR')} budget
            </p>
          </div>
          <span className="text-xl font-bold font-mono text-vault-brown">{overallPercentage}%</span>
        </div>

        {/* Big Animated Progress Bar */}
        <AnimatedProgressBar
          value={overallPercentage}
          barClassName={
            overallPercentage >= 100
              ? 'bg-red-500'
              : overallPercentage >= 90
              ? 'bg-vault-orange'
              : overallPercentage >= 75
              ? 'bg-amber-500'
              : 'bg-vault-green'
          }
          heightClass="h-3.5"
          bgClass="bg-vault-cream"
          delay={0.15}
          duration={0.9}
        />

        <div className="flex items-center justify-between text-xs text-vault-subtle pt-1">
          <span>Remaining: {formatCurrency(Math.max(0, totalBudgetLimit - totalSpentInBudgeted), 'INR')}</span>
          <div className="flex items-center gap-3 text-[11px]">
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-vault-green" /> &lt;75% Normal</span>
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-amber-500" /> 75% Warning</span>
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-vault-orange" /> 90% Alert</span>
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-red-500" /> 100%+ Exceeded</span>
          </div>
        </div>
      </div>

      {/* Category Budgets Grid */}
      <motion.div
        variants={staggerContainer(0.05)}
        initial="hidden"
        animate="visible"
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
      >
        {budgets.map((b: any) => {
          const isExceeded = b.status === 'exceeded';
          const isAlert = b.status === 'alert90';
          const isWarning = b.status === 'warning75';

          return (
            <motion.div
              key={b.id}
              variants={fadeInUp}
              whileHover={subtleCardHover}
              className={`bg-white rounded-3xl p-6 border shadow-soft flex flex-col justify-between transition-colors ${
                isExceeded
                  ? 'border-red-300 bg-red-50/20'
                  : isAlert
                  ? 'border-vault-orange/40 bg-vault-orange/5'
                  : isWarning
                  ? 'border-amber-300'
                  : 'border-vault-border'
              }`}
            >
              <div>
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2.5">
                    <span className="w-3.5 h-3.5 rounded-full shrink-0" style={{ backgroundColor: b.categoryColor }} />
                    <h3 className="font-bold text-sm text-vault-brown">{b.categoryName}</h3>
                  </div>

                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                    isExceeded
                      ? 'bg-red-100 text-red-800 border border-red-200'
                      : isAlert
                      ? 'bg-vault-orange/20 text-vault-orange-800'
                      : isWarning
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-vault-green/20 text-vault-green-700'
                  }`}>
                    {isExceeded ? 'Exceeded' : isAlert ? '90% Alert' : isWarning ? '75% Warning' : 'Safe'}
                  </span>
                </div>

                <div className="space-y-1 mb-4">
                  <div className="flex items-baseline justify-between">
                    <span className="text-xl font-bold font-mono text-vault-brown">
                      {formatCurrency(b.spent, 'INR')}
                    </span>
                    <span className="text-xs font-mono text-vault-muted font-medium">
                      of {formatCurrency(b.budgetLimit, 'INR')}
                    </span>
                  </div>

                  {/* Category Animated Progress Bar */}
                  <AnimatedProgressBar
                    value={b.percentage}
                    barClassName={
                      isExceeded
                        ? 'bg-red-500'
                        : isAlert
                        ? 'bg-vault-orange'
                        : isWarning
                        ? 'bg-amber-500'
                        : 'bg-vault-green'
                    }
                    heightClass="h-2"
                    bgClass="bg-vault-cream"
                    delay={0.25}
                    duration={0.8}
                  />
                </div>

                <div className="flex items-center justify-between text-xs text-vault-muted pt-2 border-t border-vault-border/60">
                  <span>{b.percentage}% utilized</span>
                  <span className="font-mono font-medium">
                    {isExceeded
                      ? `Over by ${formatCurrency(b.spent - b.budgetLimit, 'INR')}`
                      : `${formatCurrency(b.remaining, 'INR')} left`}
                  </span>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-vault-border/60 flex items-center justify-end">
                <button
                  onClick={() => openEdit(b.categoryId, b.budgetLimit)}
                  className="text-xs font-semibold text-vault-brown hover:text-vault-green flex items-center gap-1 transition-colors"
                >
                  <Edit className="w-3.5 h-3.5" />
                  <span>Adjust Cap</span>
                </button>
              </div>
            </motion.div>
          );
        })}
      </motion.div>

      {/* Set Budget Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-vault-brown/50 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl p-6 border border-vault-border shadow-dropdown w-full max-w-md space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-vault-border">
              <h3 className="font-bold text-base text-vault-brown">Configure Category Budget</h3>
              <button onClick={() => setModalOpen(false)} className="p-1 text-vault-subtle hover:text-vault-brown">
                <X className="w-5 h-5" />
              </button>
            </div>

            {modalError && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
                {modalError}
              </div>
            )}

            <form onSubmit={handleSaveBudget} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-vault-brown mb-1.5">Expense Category *</label>
                <select
                  value={selectedCatId}
                  onChange={e => setSelectedCatId(e.target.value)}
                  className="w-full text-sm px-3.5 py-2.5 rounded-xl border border-vault-border focus:border-vault-brown focus:outline-none bg-white font-medium"
                >
                  {categories.map((c: any) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-vault-brown mb-1.5">Monthly Spending Cap (₹) *</label>
                <input
                  type="number"
                  step="100"
                  required
                  value={budgetLimit}
                  onChange={e => setBudgetLimit(e.target.value)}
                  placeholder="e.g. 5000"
                  className="w-full text-sm px-3.5 py-2.5 rounded-xl border border-vault-border focus:border-vault-brown focus:outline-none font-mono"
                />
              </div>

              <div className="p-3 rounded-2xl bg-vault-cream/50 text-xs text-vault-muted leading-relaxed">
                Alert thresholds automatically trigger notifications at 75%, 90%, and 100% of this budget cap.
              </div>

              <div className="pt-2 flex items-center justify-end gap-3 border-t border-vault-border">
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
                  {modalLoading ? 'Saving...' : 'Save Budget'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
