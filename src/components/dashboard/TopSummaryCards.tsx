'use client';

import React from 'react';
import { motion } from 'framer-motion';
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  ArrowLeftRight,
  HandCoins,
  ShieldCheck,
  CheckCircle2,
  PiggyBank,
  Banknote,
} from 'lucide-react';
import { FinancialSummary } from '@/lib/types';
import { formatCurrency } from '@/lib/utils';
import { staggerContainer, fadeInUp, subtleCardHover } from '@/lib/animations';

interface TopSummaryCardsProps {
  summary: FinancialSummary;
}

export function TopSummaryCards({ summary }: TopSummaryCardsProps) {
  const cards = [
    {
      title: 'Total Balance / Funds',
      amount: summary.totalNetWorth,
      icon: ShieldCheck,
      color: 'text-vault-brown',
      bg: 'bg-vault-cream',
      subtext: 'Combined money across all accounts',
      highlight: true,
    },
    {
      title: 'Money Received / Allowance',
      amount: summary.totalIncomeMonth,
      icon: TrendingUp,
      color: 'text-vault-green',
      bg: 'bg-vault-green/10',
      subtext: 'Pocket money & parental support',
      badge: 'Positive',
    },
    {
      title: 'Total Expenses (This Month)',
      amount: summary.totalExpenseMonth,
      icon: TrendingDown,
      color: 'text-vault-orange',
      bg: 'bg-vault-orange/10',
      subtext: 'Real spending across all accounts',
    },
    {
      title: 'Monthly Savings Remaining',
      amount: summary.monthlySavings,
      icon: PiggyBank,
      color: summary.monthlySavings >= 0 ? 'text-vault-green' : 'text-red-500',
      bg: summary.monthlySavings >= 0 ? 'bg-vault-green/10' : 'bg-red-50',
      subtext: `${summary.savingsRate}% of allowance saved`,
    },
    {
      title: 'Transfers This Month',
      amount: summary.totalTransfersMonth,
      icon: ArrowLeftRight,
      color: 'text-vault-brown',
      bg: 'bg-vault-cream',
      subtext: 'Inter-account movements & advances',
    },
    {
      title: 'Amount to Be Repaid',
      amount: summary.totalToBeRepaid,
      icon: HandCoins,
      color: 'text-vault-orange',
      bg: 'bg-vault-orange/15',
      subtext: 'Outstanding repayable advances',
      badge: summary.totalToBeRepaid > 0 ? 'Active Debt' : 'Clear',
    },
    {
      title: 'Amount Already Repaid',
      amount: summary.totalAlreadyRepaid,
      icon: CheckCircle2,
      color: 'text-emerald-700',
      bg: 'bg-emerald-50',
      subtext: 'Returned to lending accounts',
    },
    {
      title: 'Physical Cash In Hand',
      amount: summary.totalCashInHand ?? 1250,
      icon: Banknote,
      color: 'text-emerald-700',
      bg: 'bg-emerald-50',
      subtext: `Bank accounts: ${formatCurrency(summary.totalBankBalance ?? (summary.totalNetWorth - 1250), summary.currency)}`,
      badge: 'In Pocket',
    },
  ];

  return (
    <motion.div
      variants={staggerContainer(0.04)}
      initial="hidden"
      animate="visible"
      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
    >
      {cards.map((c, i) => {
        const Icon = c.icon;
        return (
          <motion.div
            key={i}
            variants={fadeInUp}
            whileHover={subtleCardHover}
            className={`rounded-3xl p-5 border transition-shadow duration-200 hover:shadow-card ${
              c.highlight
                ? 'bg-vault-brown text-white border-vault-brown shadow-soft'
                : 'bg-white border-vault-border shadow-soft'
            }`}
          >
            <div className="flex items-center justify-between mb-3">
              <span className={`text-xs font-semibold uppercase tracking-wider ${c.highlight ? 'text-vault-cream/80' : 'text-vault-muted'}`}>
                {c.title}
              </span>
              <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${c.highlight ? 'bg-white/10 text-vault-green' : `${c.bg} ${c.color}`}`}>
                <Icon className="w-4 h-4" />
              </div>
            </div>

            <div className="flex items-baseline justify-between gap-2">
              <h3 className={`text-xl sm:text-2xl font-bold font-mono tracking-tight ${c.highlight ? 'text-white' : 'text-vault-brown'}`}>
                {formatCurrency(c.amount, summary.currency)}
              </h3>
              {c.badge && (
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                  c.badge === 'Positive'
                    ? 'bg-vault-green/20 text-vault-green-700'
                    : c.badge === 'Active Debt'
                    ? 'bg-vault-orange/20 text-vault-orange-800'
                    : 'bg-emerald-100 text-emerald-800'
                }`}>
                  {c.badge}
                </span>
              )}
            </div>

            <p className={`text-[11px] mt-2 font-medium ${c.highlight ? 'text-vault-cream/60' : 'text-vault-subtle'}`}>
              {c.subtext}
            </p>
          </motion.div>
        );
      })}
    </motion.div>
  );
}
