'use client';

import React, { useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  CartesianGrid,
  AreaChart,
  Area,
} from 'recharts';
import {
  BarChart3,
  PieChart as PieIcon,
  TrendingUp,
  ArrowLeftRight,
  HandCoins,
  Filter,
} from 'lucide-react';
import { formatCurrency } from '@/lib/utils';

interface FinancialChartsProps {
  data: {
    monthlyTrends: Array<{ month: string; income: number; expenses: number; transfers: number; savings: number; savingsRate: number }>;
    spendingByCategory: Array<{ name: string; amount: number; color: string; count: number }>;
    incomeByCategory: Array<{ name: string; amount: number; color: string; count: number }>;
    accountDistribution: Array<{ id: string; name: string; currency: string; convertedBalance: number; color: string }>;
    transferFlows: Array<{ from: string; to: string; amount: number; count: number }>;
  };
  range: string;
  onRangeChange: (r: string) => void;
  baseCurrency: string;
}

export function FinancialCharts({ data, range, onRangeChange, baseCurrency }: FinancialChartsProps) {
  const [activeChart, setActiveChart] = useState<'incomeExpense' | 'categories' | 'distribution' | 'flows' | 'savings'>('incomeExpense');

  const { monthlyTrends, spendingByCategory, accountDistribution, transferFlows } = data;

  const RANGES = [
    { id: 'thisMonth', label: 'This Month' },
    { id: 'lastMonth', label: 'Last Month' },
    { id: 'last3m', label: 'Last 3 Months' },
    { id: 'last6m', label: 'Last 6 Months' },
    { id: 'thisYear', label: 'This Year' },
    { id: 'all', label: 'All Time' },
  ];

  return (
    <div className="bg-white rounded-3xl p-6 border border-vault-border shadow-soft space-y-6">
      {/* Header with Title and Range Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-vault-brown">Financial Analytics & Trends</h2>
          <p className="text-xs text-vault-muted">Visual ledger breakdown with multi-currency consolidation in {baseCurrency}</p>
        </div>

        {/* Date Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
          {RANGES.map(r => (
            <button
              key={r.id}
              onClick={() => onRangeChange(r.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                range === r.id
                  ? 'bg-vault-brown text-white shadow-sm'
                  : 'bg-vault-cream text-vault-muted hover:text-vault-brown'
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      {/* Chart View Toggle Tabs */}
      <div className="flex items-center gap-2 border-b border-vault-border pb-3 overflow-x-auto scrollbar-none">
        <button
          onClick={() => setActiveChart('incomeExpense')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
            activeChart === 'incomeExpense'
              ? 'bg-vault-green/20 text-vault-green-700 font-bold'
              : 'text-vault-muted hover:text-vault-brown'
          }`}
        >
          <BarChart3 className="w-3.5 h-3.5" />
          <span>Income vs Spending</span>
        </button>

        <button
          onClick={() => setActiveChart('categories')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
            activeChart === 'categories'
              ? 'bg-vault-orange/20 text-vault-orange font-bold'
              : 'text-vault-muted hover:text-vault-brown'
          }`}
        >
          <PieIcon className="w-3.5 h-3.5" />
          <span>Category Breakdown</span>
        </button>

        <button
          onClick={() => setActiveChart('distribution')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
            activeChart === 'distribution'
              ? 'bg-vault-brown/15 text-vault-brown font-bold'
              : 'text-vault-muted hover:text-vault-brown'
          }`}
        >
          <PieIcon className="w-3.5 h-3.5" />
          <span>Bank Distribution</span>
        </button>

        <button
          onClick={() => setActiveChart('savings')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
            activeChart === 'savings'
              ? 'bg-emerald-100 text-emerald-800 font-bold'
              : 'text-vault-muted hover:text-vault-brown'
          }`}
        >
          <TrendingUp className="w-3.5 h-3.5" />
          <span>Savings Trend</span>
        </button>

        <button
          onClick={() => setActiveChart('flows')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
            activeChart === 'flows'
              ? 'bg-vault-brown text-white font-bold'
              : 'text-vault-muted hover:text-vault-brown'
          }`}
        >
          <ArrowLeftRight className="w-3.5 h-3.5" />
          <span>Bank Transfer Flows</span>
        </button>
      </div>

      {/* Chart Canvas Area */}
      <div className="h-80 w-full pt-2">
        {/* VIEW 1: Income vs Expenses Bar Chart */}
        {activeChart === 'incomeExpense' && (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={monthlyTrends} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E7E2D8" />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#73685E' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#73685E' }} axisLine={false} tickLine={false} />
              <Tooltip
                formatter={(val: any) => [formatCurrency(val, baseCurrency as any), '']}
                contentStyle={{ backgroundColor: '#FFFFFF', borderRadius: '12px', border: '1px solid #E7E2D8', fontSize: '12px' }}
              />
              <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
              <Bar dataKey="income" name="Income" fill="#87A96B" radius={[6, 6, 0, 0]} />
              <Bar dataKey="expenses" name="Expenditure" fill="#D5851F" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}

        {/* VIEW 2: Spending by Category Pie & Table */}
        {activeChart === 'categories' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 h-full items-center">
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie
                  data={spendingByCategory}
                  dataKey="amount"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={3}
                >
                  {spendingByCategory.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color || '#D5851F'} />
                  ))}
                </Pie>
                <Tooltip formatter={(val: any) => [formatCurrency(val, baseCurrency as any), 'Spent']} />
              </PieChart>
            </ResponsiveContainer>

            <div className="max-h-64 overflow-y-auto space-y-2 pr-2">
              {spendingByCategory.map(cat => (
                <div key={cat.name} className="flex items-center justify-between text-xs p-2 rounded-xl bg-vault-cream/50">
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: cat.color }} />
                    <span className="font-semibold text-vault-brown">{cat.name}</span>
                    <span className="text-[10px] text-vault-subtle">({cat.count} txns)</span>
                  </div>
                  <span className="font-bold font-mono text-vault-brown">
                    {formatCurrency(cat.amount, baseCurrency as any)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* VIEW 3: Bank Distribution */}
        {activeChart === 'distribution' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 h-full items-center">
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie
                  data={accountDistribution}
                  dataKey="convertedBalance"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={95}
                  paddingAngle={3}
                >
                  {accountDistribution.map((entry, index) => (
                    <Cell key={`cell-acc-${index}`} fill={entry.color || '#5A3E2B'} />
                  ))}
                </Pie>
                <Tooltip formatter={(val: any) => [formatCurrency(val, baseCurrency as any), 'Balance']} />
              </PieChart>
            </ResponsiveContainer>

            <div className="max-h-64 overflow-y-auto space-y-2 pr-2">
              {accountDistribution.map(acc => (
                <div key={acc.id} className="flex items-center justify-between text-xs p-2.5 rounded-xl bg-vault-cream/50">
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: acc.color }} />
                    <div>
                      <span className="font-semibold text-vault-brown block">{acc.name}</span>
                      <span className="text-[10px] font-mono text-vault-subtle uppercase">{acc.currency}</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="font-bold font-mono text-vault-brown block">
                      {formatCurrency(acc.convertedBalance, baseCurrency as any)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* VIEW 4: Monthly Savings Trend */}
        {activeChart === 'savings' && (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={monthlyTrends} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="savingsGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#87A96B" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#87A96B" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E7E2D8" />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#73685E' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#73685E' }} axisLine={false} tickLine={false} />
              <Tooltip
                formatter={(val: any) => [formatCurrency(val, baseCurrency as any), 'Net Savings']}
                contentStyle={{ backgroundColor: '#FFFFFF', borderRadius: '12px', border: '1px solid #E7E2D8', fontSize: '12px' }}
              />
              <Area type="monotone" dataKey="savings" stroke="#87A96B" strokeWidth={2.5} fillOpacity={1} fill="url(#savingsGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        )}

        {/* VIEW 5: Transfer Flows */}
        {activeChart === 'flows' && (
          <div className="h-full overflow-y-auto">
            {transferFlows.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-vault-subtle">
                No internal transfers recorded in this time range.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                {transferFlows.map((flow, idx) => (
                  <div key={idx} className="p-4 rounded-2xl bg-vault-cream/60 border border-vault-border flex items-center justify-between">
                    <div className="flex items-center gap-2 text-xs">
                      <span className="font-bold text-vault-brown">{flow.from}</span>
                      <ArrowLeftRight className="w-3.5 h-3.5 text-vault-green shrink-0" />
                      <span className="font-bold text-vault-brown">{flow.to}</span>
                    </div>
                    <div className="text-right">
                      <span className="font-bold font-mono text-sm text-vault-brown block">
                        {formatCurrency(flow.amount, baseCurrency as any)}
                      </span>
                      <span className="text-[10px] text-vault-subtle">{flow.count} transfers</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
