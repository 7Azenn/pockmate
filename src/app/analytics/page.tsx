'use client';

import React, { useState, useEffect } from 'react';
import {
  BarChart3,
  PieChart as PieIcon,
  TrendingUp,
  TrendingDown,
  ShieldCheck,
  PiggyBank,
  HandCoins,
  ArrowLeftRight,
  Info,
  Calendar,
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
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { formatCurrency } from '@/lib/utils';

export default function AnalyticsPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [range, setRange] = useState('last6m');

  useEffect(() => {
    document.title = 'Analytics & Trends | POCKMATE';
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

  const { monthlyTrends, spendingByCategory, accountDistribution, financialHealth } = data;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-vault-brown">Financial Health & Analytics</h1>
          <p className="text-xs text-vault-muted mt-1">
            Executive financial position scorecard, balance distributions, and long-term trends
          </p>
        </div>

        <div className="flex items-center gap-1.5 bg-white p-1 rounded-2xl border border-vault-border shadow-soft">
          {['thisMonth', 'lastMonth', 'last3m', 'last6m', 'thisYear', 'all'].map(r => (
            <button
              key={r}
              onClick={() => setRange(r)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                range === r
                  ? 'bg-vault-brown text-white shadow-sm'
                  : 'text-vault-muted hover:text-vault-brown'
              }`}
            >
              {r === 'thisMonth' ? 'This Month' : r === 'lastMonth' ? 'Last Month' : r === 'last3m' ? 'Last 3M' : r === 'last6m' ? 'Last 6M' : r === 'thisYear' ? 'This Year' : 'All'}
            </button>
          ))}
        </div>
      </div>

      {/* Mandatory Section 7 Financial Health Scorecard */}
      <div className="bg-white rounded-3xl p-6 lg:p-8 border border-vault-border shadow-soft space-y-6">
        <div className="flex items-center justify-between border-b border-vault-border pb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-vault-green/20 text-vault-green flex items-center justify-center">
              <ShieldCheck className="w-5 h-5 text-vault-green-700" />
            </div>
            <div>
              <h2 className="text-base font-bold text-vault-brown">Consolidated Financial Position</h2>
              <p className="text-xs text-vault-muted">Formulas reconciled directly from your multi-bank ledgers</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Total Assets */}
          <div className="p-4 rounded-2xl bg-vault-cream/50 border border-vault-border">
            <span className="text-[10px] font-bold uppercase tracking-wider text-vault-subtle block mb-1">
              Total Assets Across Banks
            </span>
            <span className="text-xl font-bold font-mono text-vault-brown block">
              {formatCurrency(financialHealth.totalAssets, 'INR')}
            </span>
            <p className="text-[10px] text-vault-muted mt-2 leading-relaxed">
              Sum of positive balances across all 5 banks converted to INR base currency.
            </p>
          </div>

          {/* Outstanding Obligations */}
          <div className="p-4 rounded-2xl bg-vault-orange/10 border border-vault-orange/20">
            <span className="text-[10px] font-bold uppercase tracking-wider text-vault-orange block mb-1">
              Outstanding Obligations
            </span>
            <span className="text-xl font-bold font-mono text-vault-brown block">
              {formatCurrency(financialHealth.totalLiabilities, 'INR')}
            </span>
            <p className="text-[10px] text-vault-muted mt-2 leading-relaxed">
              Active repayable advances currently owed between your bank accounts.
            </p>
          </div>

          {/* Net Financial Position */}
          <div className="p-4 rounded-2xl bg-vault-brown text-white shadow-soft">
            <span className="text-[10px] font-bold uppercase tracking-wider text-vault-cream/80 block mb-1">
              Net Financial Position
            </span>
            <span className="text-xl font-bold font-mono text-white block">
              {formatCurrency(financialHealth.netWorth, 'INR')}
            </span>
            <p className="text-[10px] text-vault-cream/60 mt-2 leading-relaxed">
              Total Assets minus Outstanding Liabilities. True consolidated personal equity.
            </p>
          </div>

          {/* Emergency Fund Months */}
          <div className="p-4 rounded-2xl bg-vault-cream/50 border border-vault-border">
            <span className="text-[10px] font-bold uppercase tracking-wider text-vault-subtle block mb-1">
              Emergency Fund Runway
            </span>
            <span className="text-xl font-bold font-mono text-emerald-700 block">
              {financialHealth.emergencyFundMonths} Months
            </span>
            <p className="text-[10px] text-vault-muted mt-2 leading-relaxed">
              Total liquid assets divided by average monthly expenditure.
            </p>
          </div>
        </div>
      </div>

      {/* Net Savings & Cash Flow Area Chart */}
      <div className="bg-white rounded-3xl p-6 border border-vault-border shadow-soft space-y-4">
        <div>
          <h2 className="text-base font-bold text-vault-brown">Cumulative Savings & Cash Flow Trend</h2>
          <p className="text-xs text-vault-muted">Monthly savings generated (excluding internal transfers)</p>
        </div>

        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={monthlyTrends} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="anaSavingsGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#87A96B" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#87A96B" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E7E2D8" />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#73685E' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#73685E' }} axisLine={false} tickLine={false} />
              <Tooltip
                formatter={(val: any) => [formatCurrency(val, 'INR'), 'Savings']}
                contentStyle={{ backgroundColor: '#FFFFFF', borderRadius: '12px', border: '1px solid #E7E2D8', fontSize: '12px' }}
              />
              <Area type="monotone" dataKey="savings" stroke="#87A96B" strokeWidth={2.5} fill="url(#anaSavingsGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Account Balance Distribution Pie */}
      <div className="bg-white rounded-3xl p-6 border border-vault-border shadow-soft space-y-4">
        <div>
          <h2 className="text-base font-bold text-vault-brown">Bank Account Distribution</h2>
          <p className="text-xs text-vault-muted">Asset allocation across your 5 banks</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={accountDistribution}
                  dataKey="convertedBalance"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={90}
                  paddingAngle={3}
                >
                  {accountDistribution.map((entry: any, index: number) => (
                    <Cell key={`cell-acc-ana-${index}`} fill={entry.color || '#5A3E2B'} />
                  ))}
                </Pie>
                <Tooltip formatter={(val: any) => [formatCurrency(val, 'INR'), 'INR Equivalent']} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="space-y-2">
            {accountDistribution.map((acc: any) => (
              <div key={acc.id} className="p-3 rounded-2xl bg-vault-cream/50 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2.5">
                  <span className="w-3.5 h-3.5 rounded-full" style={{ backgroundColor: acc.color }} />
                  <div>
                    <span className="font-bold text-vault-brown block">{acc.name}</span>
                    <span className="text-[10px] text-vault-subtle font-mono uppercase">{acc.currency}</span>
                  </div>
                </div>
                <span className="font-bold font-mono text-vault-brown">
                  {formatCurrency(acc.convertedBalance, 'INR')}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
