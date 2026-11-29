'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  Landmark,
  Building2,
  Smartphone,
  Radio,
  Globe,
  Wallet,
  Banknote,
  Coins,
  ArrowUpRight,
  ArrowDownLeft,
  ArrowRight,
  HandCoins,
  ChevronRight,
  TrendingUp,
  TrendingDown,
} from 'lucide-react';
import { AccountLedgerSummary } from '@/lib/types';
import { formatCurrency } from '@/lib/utils';
import { staggerContainer, fadeInUp, subtleCardHover } from '@/lib/animations';

interface BankAccountCardsProps {
  accounts: AccountLedgerSummary[];
}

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

export function BankAccountCards({ accounts }: BankAccountCardsProps) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-vault-brown">Connected Bank Accounts</h2>
          <p className="text-xs text-vault-muted">Click any account to inspect its complete financial statement & activity</p>
        </div>
        <Link
          href="/accounts"
          className="text-xs font-semibold text-vault-brown hover:text-vault-green flex items-center gap-1 transition-colors"
        >
          <span>Manage Accounts</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      <motion.div
        variants={staggerContainer(0.06)}
        initial="hidden"
        animate="visible"
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
      >
        {accounts.map(item => {
          const acc = item.account;
          const Icon = ICON_MAP[acc.icon] || Landmark;
          const isForeign = acc.currency !== 'INR';

          return (
            <motion.div
              key={acc.id}
              variants={fadeInUp}
              whileHover={subtleCardHover}
            >
              <Link
                href={`/accounts/${acc.id}`}
                className="group block bg-white rounded-3xl p-5 border border-vault-border shadow-soft hover:shadow-card transition-shadow duration-200 h-full flex flex-col justify-between"
              >
              {/* Account Card Header */}
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div
                    className="w-11 h-11 rounded-2xl flex items-center justify-center text-white shadow-sm transition-transform group-hover:scale-105"
                    style={{ backgroundColor: acc.color || '#5A3E2B' }}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-vault-brown group-hover:text-vault-green transition-colors">
                      {acc.name}
                    </h3>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      {acc.accountNumber && (
                        <span className="text-[10px] font-mono font-medium px-1.5 py-0.2 rounded bg-vault-cream border border-vault-border text-vault-subtle">
                          {acc.accountNumber}
                        </span>
                      )}
                      {acc.nickname && acc.nickname !== acc.name && !acc.nickname.includes(acc.accountNumber || '') && (
                        <p className="text-xs text-vault-muted font-medium">{acc.nickname}</p>
                      )}
                    </div>
                  </div>
                </div>

                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full font-mono uppercase ${
                    acc.type === 'cash'
                      ? 'bg-emerald-100 border border-emerald-200 text-emerald-800'
                      : 'bg-vault-cream border border-vault-border text-vault-brown'
                  }`}
                >
                  {acc.type === 'cash' ? 'Cash' : acc.currency}
                </span>
              </div>

              {/* Current & Converted Balance */}
              <div className="mb-4 pb-4 border-b border-vault-border/60">
                <span className="text-[11px] font-semibold text-vault-subtle uppercase tracking-wider block mb-0.5">
                  Current Balance
                </span>
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl font-bold font-mono text-vault-brown">
                    {formatCurrency(item.currentBalance, acc.currency)}
                  </span>
                  {isForeign && (
                    <span className="text-xs font-mono font-medium text-vault-muted">
                      ≈ {formatCurrency(item.convertedBalance, 'INR')}
                    </span>
                  )}
                </div>

                {isForeign && (
                  <p className="text-[10px] text-vault-subtle mt-1 font-mono">
                    Rate: 1 {acc.currency} = ₹{item.exchangeRate.toFixed(2)} INR
                  </p>
                )}
              </div>

              {/* Mandatory 4-Metric Grid */}
              <div className="grid grid-cols-2 gap-2.5 text-xs">
                <div className="p-2.5 rounded-xl bg-vault-cream/50">
                  <div className="flex items-center gap-1.5 text-vault-muted mb-0.5">
                    <TrendingUp className="w-3.5 h-3.5 text-vault-green" />
                    <span className="text-[11px] font-medium">Money Received</span>
                  </div>
                  <span className="font-bold font-mono text-vault-brown">
                    {formatCurrency(item.totalReceived, acc.currency)}
                  </span>
                </div>

                <div className="p-2.5 rounded-xl bg-vault-cream/50">
                  <div className="flex items-center gap-1.5 text-vault-muted mb-0.5">
                    <TrendingDown className="w-3.5 h-3.5 text-vault-orange" />
                    <span className="text-[11px] font-medium">Money Spent</span>
                  </div>
                  <span className="font-bold font-mono text-vault-brown">
                    {formatCurrency(item.totalSpent, acc.currency)}
                  </span>
                </div>

                <div className="p-2.5 rounded-xl bg-vault-cream/50">
                  <div className="flex items-center gap-1.5 text-vault-muted mb-0.5">
                    <ArrowDownLeft className="w-3.5 h-3.5 text-emerald-600" />
                    <span className="text-[11px] font-medium">Transferred In</span>
                  </div>
                  <span className="font-bold font-mono text-vault-brown">
                    {formatCurrency(item.totalTransferredIn, acc.currency)}
                  </span>
                </div>

                <div className="p-2.5 rounded-xl bg-vault-cream/50">
                  <div className="flex items-center gap-1.5 text-vault-muted mb-0.5">
                    <ArrowUpRight className="w-3.5 h-3.5 text-vault-brown" />
                    <span className="text-[11px] font-medium">Transferred Out</span>
                  </div>
                  <span className="font-bold font-mono text-vault-brown">
                    {formatCurrency(item.totalTransferredOut, acc.currency)}
                  </span>
                </div>
              </div>

              {/* Obligation Flags if any */}
              {(item.owedToThisAccount > 0 || item.thisAccountOwes > 0) && (
                <div className="mt-3 pt-2.5 border-t border-dashed border-vault-border/80 flex items-center justify-between text-[11px]">
                  {item.owedToThisAccount > 0 && (
                    <span className="text-vault-green font-semibold flex items-center gap-1">
                      <HandCoins className="w-3 h-3" />
                      <span>Owed to bank: {formatCurrency(item.owedToThisAccount, acc.currency)}</span>
                    </span>
                  )}
                  {item.thisAccountOwes > 0 && (
                    <span className="text-vault-orange font-semibold flex items-center gap-1">
                      <HandCoins className="w-3 h-3" />
                      <span>Bank owes back: {formatCurrency(item.thisAccountOwes, acc.currency)}</span>
                    </span>
                  )}
                </div>
              )}
            </Link>
          </motion.div>
        );
      })}
    </motion.div>
  </div>
);
}
