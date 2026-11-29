'use client';

import React from 'react';
import Link from 'next/link';
import {
  ArrowUpRight,
  ArrowDownLeft,
  ArrowLeftRight,
  HandCoins,
  Receipt,
  ChevronRight,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { Transaction, RepaymentObligation, Currency } from '@/lib/types';
import { formatCurrency, formatDateTime } from '@/lib/utils';
import { motion } from 'framer-motion';
import { staggerContainer, fadeInUp, subtleCardHover } from '@/lib/animations';
import { AnimatedProgressBar } from '@/components/common/AnimatedProgressBar';

interface RecentActivityProps {
  transactions: Transaction[];
  activeObligations: RepaymentObligation[];
  baseCurrency: Currency;
  onOpenRepaymentModal?: (obligationId: string) => void;
}

export function RecentActivity({
  transactions,
  activeObligations,
  baseCurrency,
  onOpenRepaymentModal,
}: RecentActivityProps) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* 2 Cols: Recent Transactions Table */}
      <div className="lg:col-span-2 bg-white rounded-3xl p-6 border border-vault-border shadow-soft">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-base font-bold text-vault-brown">Recent Ledger Transactions</h3>
            <p className="text-xs text-vault-muted">Latest verified activity across your accounts</p>
          </div>
          <Link
            href="/transactions"
            className="text-xs font-semibold text-vault-brown hover:text-vault-green flex items-center gap-1 transition-colors"
          >
            <span>View All</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {transactions.length === 0 ? (
          <div className="py-12 text-center text-xs text-vault-subtle">
            No transactions recorded yet. Use the Quick Action button to record your first transaction.
          </div>
        ) : (
          <motion.div
            variants={staggerContainer(0.04)}
            initial="hidden"
            animate="visible"
            className="divide-y divide-vault-border/60"
          >
            {transactions.slice(0, 7).map(tx => {
              const isIncome = tx.type === 'income';
              const isExpense = tx.type === 'expense';
              const isTransfer = tx.type === 'transfer';
              const isAdvance = tx.type === 'advance';
              const isRepayment = tx.type === 'repayment';

              return (
                <motion.div
                  key={tx.id}
                  variants={fadeInUp}
                  className="py-3 flex items-center justify-between gap-4 hover:bg-vault-cream/30 px-2 rounded-xl transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                        isIncome
                          ? 'bg-vault-green/20 text-vault-green-700'
                          : isExpense
                          ? 'bg-vault-orange/15 text-vault-orange'
                          : isAdvance
                          ? 'bg-amber-100 text-amber-800'
                          : isRepayment
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-vault-cream text-vault-brown'
                      }`}
                    >
                      {isIncome && <ArrowDownLeft className="w-4 h-4" />}
                      {isExpense && <ArrowUpRight className="w-4 h-4" />}
                      {isTransfer && <ArrowLeftRight className="w-4 h-4" />}
                      {isAdvance && <HandCoins className="w-4 h-4" />}
                      {isRepayment && <CheckCircle2 className="w-4 h-4" />}
                    </div>

                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-vault-brown">{tx.title}</span>
                        {isAdvance && (
                          <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-vault-orange/15 text-vault-orange uppercase">
                            Advance
                          </span>
                        )}
                        {isRepayment && (
                          <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 uppercase">
                            Repayment
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-vault-subtle">
                        {tx.categoryName} • {formatDateTime(tx.date, tx.time)}
                      </p>
                    </div>
                  </div>

                  <div className="text-right">
                    <span
                      className={`text-sm font-bold font-mono block ${
                        isIncome
                          ? 'text-vault-green'
                          : isExpense
                          ? 'text-vault-orange'
                          : 'text-vault-brown'
                      }`}
                    >
                      {isIncome ? '+' : isExpense ? '-' : ''}
                      {formatCurrency(tx.amount, baseCurrency)}
                    </span>
                    <span className="text-[10px] text-vault-subtle font-medium">{tx.paymentMethod}</span>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        )}
      </div>

      {/* 1 Col: Repayment Obligations Widget */}
      <div className="bg-white rounded-3xl p-6 border border-vault-border shadow-soft flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-vault-orange/15 text-vault-orange flex items-center justify-center">
                <HandCoins className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-base font-bold text-vault-brown">Active Repayments</h3>
                <p className="text-xs text-vault-muted">Inter-bank debts awaiting settlement</p>
              </div>
            </div>
            <Link
              href="/repayments"
              className="text-xs font-semibold text-vault-brown hover:text-vault-green"
            >
              Manager
            </Link>
          </div>

          {activeObligations.length === 0 ? (
            <div className="py-8 text-center bg-vault-cream/40 rounded-2xl p-4 border border-vault-border/60">
              <CheckCircle2 className="w-8 h-8 text-vault-green mx-auto mb-2" />
              <p className="text-xs font-bold text-vault-brown">All Accounts Balanced</p>
              <p className="text-[11px] text-vault-subtle mt-0.5">
                No outstanding repayable advances currently active across your banks.
              </p>
            </div>
          ) : (
            <motion.div
              variants={staggerContainer(0.08)}
              initial="hidden"
              animate="visible"
              className="space-y-3"
            >
              {activeObligations.slice(0, 3).map(obl => {
                const percent = Math.min(100, Math.round((obl.totalRepaid / obl.originalAmount) * 100));

                return (
                  <motion.div
                    key={obl.id}
                    variants={fadeInUp}
                    whileHover={subtleCardHover}
                    className="p-3.5 rounded-2xl bg-vault-cream/50 border border-vault-border"
                  >
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="font-bold text-vault-brown truncate max-w-[160px]" title={obl.notes || 'Inter-Bank Advance'}>
                        {obl.notes || 'Inter-Bank Advance'}
                      </span>
                      <span className="font-mono font-bold text-vault-orange">
                        {formatCurrency(obl.remainingAmount, baseCurrency)} left
                      </span>
                    </div>

                    {/* Animated Progress bar */}
                    <div className="mb-2">
                      <AnimatedProgressBar
                        value={percent}
                        barClassName="bg-vault-green"
                        heightClass="h-2"
                        bgClass="bg-vault-border/60"
                        delay={0.2}
                      />
                    </div>

                    <div className="flex items-center justify-between text-[10px] text-vault-subtle">
                      <span>Repaid {percent}% ({formatCurrency(obl.totalRepaid, baseCurrency)})</span>
                      <Link
                        href="/repayments"
                        className="font-bold text-vault-brown hover:text-vault-green flex items-center gap-0.5"
                      >
                        <span>Settle</span>
                        <ChevronRight className="w-3 h-3" />
                      </Link>
                    </div>
                  </motion.div>
                );
              })}
            </motion.div>
          )}
        </div>

        {/* Repayment quick tip */}
        <div className="mt-4 pt-4 border-t border-vault-border/60 text-[11px] text-vault-muted leading-relaxed">
          <span className="font-bold text-vault-brown">Note:</span> Repayments move funds back to the lending bank without artificially counting as income or expense.
        </div>
      </div>
    </div>
  );
}
