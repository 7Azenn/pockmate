'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  ArrowLeft,
  Landmark,
  Building2,
  Smartphone,
  Radio,
  Globe,
  Wallet,
  Banknote,
  Coins,
  TrendingUp,
  TrendingDown,
  ArrowLeftRight,
  HandCoins,
  ArrowDownLeft,
  ArrowUpRight,
  Filter,
  Search,
  Receipt,
  FileSpreadsheet,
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
} from 'recharts';
import { formatCurrency, formatDateTime } from '@/lib/utils';
import { motion } from 'framer-motion';
import { staggerContainer, fadeInUp, subtleCardHover } from '@/lib/animations';
import { Account, AccountLedgerSummary, Transaction, RepaymentObligation } from '@/lib/types';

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

export default function AccountDetailPage() {
  const params = useParams();
  const id = params?.id as string;

  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [typeFilter, setTypeFilter] = useState('all');
  const [search, setSearch] = useState('');

  useEffect(() => {
    if (id) loadAccountDetail();
  }, [id]);

  const loadAccountDetail = async () => {
    try {
      const res = await fetch(`/api/accounts/${id}`);
      const json = await res.json();
      if (json.success && json.data) {
        setData(json.data);
        if (json.data.account?.name) {
          document.title = `${json.data.account.name} | POCKMATE`;
        }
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

  const { account, ledger, transactions, obligations, monthlyActivity } = data;
  const Icon = ICON_MAP[account.icon] || Landmark;
  const isForeign = account.currency !== 'INR';

  // Filter transactions
  const filteredTransactions = transactions.filter((t: Transaction) => {
    if (typeFilter !== 'all' && t.type !== typeFilter) return false;
    if (search.trim() && !t.title.toLowerCase().includes(search.toLowerCase()) && !t.categoryName.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="space-y-8">
      {/* Top Navigation */}
      <div className="flex items-center justify-between">
        <Link
          href="/accounts"
          className="inline-flex items-center gap-2 text-xs font-semibold text-vault-muted hover:text-vault-brown transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to All Accounts</span>
        </Link>
      </div>

      {/* Account Hero Banner */}
      <div className="bg-white rounded-3xl p-6 lg:p-8 border border-vault-border shadow-soft flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div
            className="w-16 h-16 rounded-3xl flex items-center justify-center text-white shadow-card shrink-0"
            style={{ backgroundColor: account.color || '#5A3E2B' }}
          >
            <Icon className="w-8 h-8" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold text-vault-brown">{account.name}</h1>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-vault-cream border border-vault-border text-vault-brown font-mono uppercase">
                {account.currency}
              </span>
            </div>
            <p className="text-xs text-vault-muted font-medium mt-0.5">
              {account.bankName} {account.accountNumber ? `(${account.accountNumber})` : ''} • {account.type.toUpperCase()} ACCOUNT
            </p>
          </div>
        </div>

        {/* Big Balance Box */}
        <div className="text-left md:text-right p-4 rounded-2xl bg-vault-cream/60 border border-vault-border">
          <span className="text-[11px] font-semibold text-vault-subtle uppercase tracking-wider block">
            Current Available Balance
          </span>
          <div className="flex items-baseline md:justify-end gap-2">
            <span className="text-3xl font-bold font-mono text-vault-brown">
              {formatCurrency(ledger.currentBalance, account.currency)}
            </span>
            {isForeign && (
              <span className="text-xs font-mono font-medium text-vault-muted">
                ≈ {formatCurrency(ledger.convertedBalance, 'INR')}
              </span>
            )}
          </div>
          <p className="text-[10px] text-vault-subtle mt-1 font-mono">
            Opening Balance: {formatCurrency(ledger.openingBalance, account.currency)}
          </p>
        </div>
      </div>

      {/* Mandatory Account Ledger Statistics Grid */}
      <motion.div
        variants={staggerContainer(0.04)}
        initial="hidden"
        animate="visible"
        className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3"
      >
        <motion.div variants={fadeInUp} whileHover={subtleCardHover} className="p-4 rounded-2xl bg-white border border-vault-border shadow-soft">
          <span className="text-[10px] font-bold uppercase text-vault-subtle block mb-1">
            Total Incoming (Income)
          </span>
          <span className="text-base font-bold font-mono text-vault-green block">
            {formatCurrency(ledger.totalReceived, account.currency)}
          </span>
        </motion.div>

        <motion.div variants={fadeInUp} whileHover={subtleCardHover} className="p-4 rounded-2xl bg-white border border-vault-border shadow-soft">
          <span className="text-[10px] font-bold uppercase text-vault-subtle block mb-1">
            Total Expenses
          </span>
          <span className="text-base font-bold font-mono text-vault-orange block">
            {formatCurrency(ledger.totalSpent, account.currency)}
          </span>
        </motion.div>

        <motion.div variants={fadeInUp} whileHover={subtleCardHover} className="p-4 rounded-2xl bg-white border border-vault-border shadow-soft">
          <span className="text-[10px] font-bold uppercase text-vault-subtle block mb-1">
            Transfers Received
          </span>
          <span className="text-base font-bold font-mono text-vault-brown block">
            {formatCurrency(ledger.totalTransferredIn, account.currency)}
          </span>
        </motion.div>

        <motion.div variants={fadeInUp} whileHover={subtleCardHover} className="p-4 rounded-2xl bg-white border border-vault-border shadow-soft">
          <span className="text-[10px] font-bold uppercase text-vault-subtle block mb-1">
            Transfers Sent
          </span>
          <span className="text-base font-bold font-mono text-vault-brown block">
            {formatCurrency(ledger.totalTransferredOut, account.currency)}
          </span>
        </motion.div>

        <motion.div variants={fadeInUp} whileHover={subtleCardHover} className="p-4 rounded-2xl bg-white border border-vault-border shadow-soft">
          <span className="text-[10px] font-bold uppercase text-vault-subtle block mb-1">
            Owed to this Account
          </span>
          <span className="text-base font-bold font-mono text-emerald-700 block">
            {formatCurrency(ledger.owedToThisAccount, account.currency)}
          </span>
        </motion.div>

        <motion.div variants={fadeInUp} whileHover={subtleCardHover} className="p-4 rounded-2xl bg-white border border-vault-border shadow-soft">
          <span className="text-[10px] font-bold uppercase text-vault-subtle block mb-1">
            This Account Owes
          </span>
          <span className="text-base font-bold font-mono text-vault-orange block">
            {formatCurrency(ledger.thisAccountOwes, account.currency)}
          </span>
        </motion.div>
      </motion.div>

      {/* Monthly Activity Chart for this Account */}
      {monthlyActivity && monthlyActivity.length > 0 && (
        <div className="bg-white rounded-3xl p-6 border border-vault-border shadow-soft space-y-4">
          <div>
            <h3 className="text-base font-bold text-vault-brown">Monthly Cash Flow Activity</h3>
            <p className="text-xs text-vault-muted">Incoming money, expenses, and inter-bank transfers over time</p>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyActivity} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E7E2D8" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#73685E' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#73685E' }} axisLine={false} tickLine={false} />
                <Tooltip
                  formatter={(val: any) => [formatCurrency(val, account.currency), '']}
                  contentStyle={{ backgroundColor: '#FFFFFF', borderRadius: '12px', border: '1px solid #E7E2D8', fontSize: '12px' }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="income" name="Income" fill="#87A96B" radius={[4, 4, 0, 0]} />
                <Bar dataKey="expenses" name="Expenses" fill="#D5851F" radius={[4, 4, 0, 0]} />
                <Bar dataKey="transfersIn" name="Transfers In" fill="#5A3E2B" radius={[4, 4, 0, 0]} />
                <Bar dataKey="transfersOut" name="Transfers Out" fill="#A89F93" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Account Specific Transaction History Table */}
      <div className="bg-white rounded-3xl p-6 border border-vault-border shadow-soft space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-bold text-vault-brown">Account Transaction History</h3>
            <p className="text-xs text-vault-muted">
              Every incoming deposit, expenditure, transfer, advance, and repayment involving {account.name}
            </p>
          </div>

          {/* Filter Bar */}
          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-vault-subtle" />
              <input
                type="text"
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Filter description..."
                className="text-xs bg-vault-cream/80 text-vault-text pl-9 pr-3 py-1.5 rounded-xl border border-vault-border focus:outline-none"
              />
            </div>

            <select
              value={typeFilter}
              onChange={e => setTypeFilter(e.target.value)}
              className="text-xs bg-vault-cream/80 text-vault-text px-3 py-1.5 rounded-xl border border-vault-border focus:outline-none"
            >
              <option value="all">All Types</option>
              <option value="income">Income</option>
              <option value="expense">Expenses</option>
              <option value="transfer">Internal Transfers</option>
              <option value="advance">Repayable Advances</option>
              <option value="repayment">Repayments</option>
            </select>
          </div>
        </div>

        {filteredTransactions.length === 0 ? (
          <div className="py-12 text-center text-xs text-vault-subtle">
            No transactions matching this filter for {account.name}.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-vault-border text-vault-subtle uppercase text-[10px]">
                  <th className="py-2.5 px-3">Date</th>
                  <th className="py-2.5 px-3">Description</th>
                  <th className="py-2.5 px-3">Category</th>
                  <th className="py-2.5 px-3">Type</th>
                  <th className="py-2.5 px-3 text-right">Amount</th>
                  <th className="py-2.5 px-3 text-right">Method</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-vault-border/50">
                {filteredTransactions.map((tx: Transaction) => {
                  const isIncoming = tx.toAccountId === account.id;
                  const isOutgoing = tx.fromAccountId === account.id;

                  return (
                    <tr key={tx.id} className="hover:bg-vault-cream/30 transition-colors">
                      <td className="py-3 px-3 font-mono text-vault-muted whitespace-nowrap">
                        {formatDateTime(tx.date, tx.time)}
                      </td>
                      <td className="py-3 px-3 font-semibold text-vault-brown">
                        {tx.title}
                        {tx.referenceId && (
                          <span className="block text-[10px] font-mono text-vault-subtle">{tx.referenceId}</span>
                        )}
                      </td>
                      <td className="py-3 px-3 text-vault-muted">
                        <span className="px-2 py-0.5 rounded-md bg-vault-cream border border-vault-border/60">
                          {tx.categoryName}
                        </span>
                      </td>
                      <td className="py-3 px-3">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                          tx.type === 'income'
                            ? 'bg-vault-green/20 text-vault-green-700'
                            : tx.type === 'expense'
                            ? 'bg-vault-orange/15 text-vault-orange'
                            : tx.type === 'advance'
                            ? 'bg-amber-100 text-amber-800'
                            : tx.type === 'repayment'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-vault-cream text-vault-brown'
                        }`}>
                          {tx.type}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-right font-mono font-bold whitespace-nowrap">
                        <span className={isIncoming ? 'text-vault-green' : isOutgoing ? 'text-vault-orange' : 'text-vault-brown'}>
                          {isIncoming ? '+' : isOutgoing ? '-' : ''}
                          {formatCurrency(tx.amount, account.currency)}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-right font-medium text-vault-muted">
                        {tx.paymentMethod}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
