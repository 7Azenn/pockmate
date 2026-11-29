'use client';

import React, { useState, useEffect } from 'react';
import {
  TrendingUp,
  TrendingDown,
  PieChart as PieIcon,
  PiggyBank,
  ArrowUpRight,
  ArrowDownLeft,
  Calendar,
  Filter,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { formatCurrency } from '@/lib/utils';
import { motion } from 'framer-motion';
import { staggerContainer, fadeInUp, subtleCardHover } from '@/lib/animations';
import { AnimatedProgressBar } from '@/components/common/AnimatedProgressBar';

export default function IncomeExpensePage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [range, setRange] = useState('last6m');

  useEffect(() => {
    document.title = 'Income & Expenses | POCKMATE';
    loadAnalytics();
  }, [range]);

  const loadAnalytics = async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/analytics?range=${range}`);
      const json = await res.json();
      if (json.success && json.data) {
        setData(json.data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  if (loading || !data) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-vault-brown border-t-vault-green rounded-full animate-spin" />
      </div>
    );
  }

  const { monthlyTrends, spendingByCategory, incomeByCategory } = data;

  const totalIncome = monthlyTrends.reduce((s: number, m: any) => s + m.income, 0);
  const totalExpenses = monthlyTrends.reduce((s: number, m: any) => s + m.expenses, 0);
  const totalSavings = totalIncome - totalExpenses;
  const overallSavingsRate = totalIncome > 0 ? Math.round((totalSavings / totalIncome) * 100) : 0;

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-vault-brown">Income & Expenditure Analytics</h1>
          <p className="text-xs text-vault-muted mt-1">
            Real cash flows analyzed with strict exclusion of internal bank transfers and repayments
          </p>
        </div>

        {/* Date Filter */}
        <div className="flex items-center gap-1.5 bg-white p-1 rounded-2xl border border-vault-border shadow-soft">
          {['thisMonth', 'lastMonth', 'last3m', 'last6m', 'thisYear'].map(r => (
            <button
              key={r}
              onClick={() => setRange(r)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                range === r
                  ? 'bg-vault-brown text-white shadow-sm'
                  : 'text-vault-muted hover:text-vault-brown'
              }`}
            >
              {r === 'thisMonth' ? 'This Month' : r === 'lastMonth' ? 'Last Month' : r === 'last3m' ? 'Last 3M' : r === 'last6m' ? 'Last 6M' : 'This Year'}
            </button>
          ))}
        </div>
      </div>

      {/* Top 4 Metrics Cards */}
      <motion.div
        variants={staggerContainer(0.05)}
        initial="hidden"
        animate="visible"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
      >
        <motion.div variants={fadeInUp} whileHover={subtleCardHover} className="bg-white rounded-3xl p-5 border border-vault-border shadow-soft">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-vault-subtle">Total Income</span>
            <div className="w-8 h-8 rounded-xl bg-vault-green/20 text-vault-green flex items-center justify-center">
              <TrendingUp className="w-4 h-4 text-vault-green-700" />
            </div>
          </div>
          <span className="text-2xl font-bold font-mono text-vault-green block">
            {formatCurrency(totalIncome, 'INR')}
          </span>
          <span className="text-[10px] text-vault-muted block mt-1">Selected period salary & deposits</span>
        </motion.div>

        <motion.div variants={fadeInUp} whileHover={subtleCardHover} className="bg-white rounded-3xl p-5 border border-vault-border shadow-soft">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-vault-subtle">Total Expenditure</span>
            <div className="w-8 h-8 rounded-xl bg-vault-orange/15 text-vault-orange flex items-center justify-center">
              <TrendingDown className="w-4 h-4" />
            </div>
          </div>
          <span className="text-2xl font-bold font-mono text-vault-orange block">
            {formatCurrency(totalExpenses, 'INR')}
          </span>
          <span className="text-[10px] text-vault-muted block mt-1">Real spending across all banks</span>
        </motion.div>

        <motion.div variants={fadeInUp} whileHover={subtleCardHover} className="bg-white rounded-3xl p-5 border border-vault-border shadow-soft">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-vault-subtle">Net Savings</span>
            <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center">
              <PiggyBank className="w-4 h-4" />
            </div>
          </div>
          <span className={`text-2xl font-bold font-mono block ${totalSavings >= 0 ? 'text-emerald-700' : 'text-red-600'}`}>
            {formatCurrency(totalSavings, 'INR')}
          </span>
          <span className="text-[10px] text-vault-muted block mt-1">Income minus Expenses</span>
        </motion.div>

        <motion.div variants={fadeInUp} whileHover={subtleCardHover} className="bg-white rounded-3xl p-5 border border-vault-border shadow-soft">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-vault-subtle">Savings Rate</span>
            <span className="text-xs font-bold font-mono text-vault-brown">{overallSavingsRate}%</span>
          </div>
          <div className="my-2">
            <AnimatedProgressBar
              value={overallSavingsRate}
              barClassName="bg-vault-green"
              heightClass="h-2.5"
              bgClass="bg-vault-border/60"
              delay={0.2}
            />
          </div>
          <span className="text-[10px] text-vault-muted block">Percent of income preserved</span>
        </motion.div>
      </motion.div>

      {/* Monthly Income vs Expenditure Chart */}
      <div className="bg-white rounded-3xl p-6 border border-vault-border shadow-soft space-y-4">
        <div>
          <h2 className="text-base font-bold text-vault-brown">Monthly Cash Flow Comparison</h2>
          <p className="text-xs text-vault-muted">Income credited vs Expenses debited over time</p>
        </div>

        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={monthlyTrends} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E7E2D8" />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#73685E' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#73685E' }} axisLine={false} tickLine={false} />
              <Tooltip
                formatter={(val: any) => [formatCurrency(val, 'INR'), '']}
                contentStyle={{ backgroundColor: '#FFFFFF', borderRadius: '12px', border: '1px solid #E7E2D8', fontSize: '12px' }}
              />
              <Legend wrapperStyle={{ fontSize: '12px' }} />
              <Bar dataKey="income" name="Total Income" fill="#87A96B" radius={[6, 6, 0, 0]} />
              <Bar dataKey="expenses" name="Total Expenses" fill="#D5851F" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Category Breakdowns: Spending & Income */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Spending by Category */}
        <div className="bg-white rounded-3xl p-6 border border-vault-border shadow-soft space-y-4">
          <div>
            <h3 className="text-base font-bold text-vault-brown">Expenditure by Category</h3>
            <p className="text-xs text-vault-muted">Ranked from highest to lowest spending</p>
          </div>

          <div className="divide-y divide-vault-border/50 max-h-72 overflow-y-auto">
            {spendingByCategory.length === 0 ? (
              <p className="text-xs text-vault-subtle py-8 text-center">No expenditure recorded in this period.</p>
            ) : (
              spendingByCategory.map((c: any) => {
                const pct = totalExpenses > 0 ? Math.round((c.amount / totalExpenses) * 100) : 0;
                return (
                  <div key={c.name} className="py-2.5 text-xs space-y-1">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: c.color }} />
                        <span className="font-semibold text-vault-brown">{c.name}</span>
                        <span className="text-[10px] text-vault-subtle font-mono">({c.count} txns • {pct}%)</span>
                      </div>
                      <span className="font-bold font-mono text-vault-orange">
                        {formatCurrency(c.amount, 'INR')}
                      </span>
                    </div>
                    <AnimatedProgressBar
                      value={pct}
                      barClassName="bg-vault-orange"
                      heightClass="h-1"
                      bgClass="bg-vault-cream"
                      delay={0.1}
                      duration={0.6}
                    />
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Income by Category */}
        <div className="bg-white rounded-3xl p-6 border border-vault-border shadow-soft space-y-4">
          <div>
            <h3 className="text-base font-bold text-vault-brown">Income by Source</h3>
            <p className="text-xs text-vault-muted">Earnings and deposits breakdown</p>
          </div>

          <div className="divide-y divide-vault-border/50 max-h-72 overflow-y-auto">
            {incomeByCategory.length === 0 ? (
              <p className="text-xs text-vault-subtle py-8 text-center">No income recorded in this period.</p>
            ) : (
              incomeByCategory.map((c: any) => {
                const pct = totalIncome > 0 ? Math.round((c.amount / totalIncome) * 100) : 0;
                return (
                  <div key={c.name} className="py-2.5 text-xs space-y-1">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: c.color }} />
                        <span className="font-semibold text-vault-brown">{c.name}</span>
                        <span className="text-[10px] text-vault-subtle font-mono">({c.count} credits • {pct}%)</span>
                      </div>
                      <span className="font-bold font-mono text-vault-green">
                        {formatCurrency(c.amount, 'INR')}
                      </span>
                    </div>
                    <AnimatedProgressBar
                      value={pct}
                      barClassName="bg-vault-green"
                      heightClass="h-1"
                      bgClass="bg-vault-cream"
                      delay={0.1}
                      duration={0.6}
                    />
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
