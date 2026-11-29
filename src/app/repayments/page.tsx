'use client';

import React, { useState, useEffect } from 'react';
import {
  HandCoins,
  CheckCircle2,
  Clock,
  ArrowRight,
  Plus,
  ShieldCheck,
  History,
  AlertCircle,
  X,
  TrendingDown,
  Building2,
} from 'lucide-react';
import { formatCurrency, formatDateTime } from '@/lib/utils';
import { RepaymentObligation, RepaymentRecord } from '@/lib/types';
import { QuickActionsModal } from '@/components/layout/QuickActionsModal';
import { motion } from 'framer-motion';
import { staggerContainer, fadeInUp, subtleCardHover } from '@/lib/animations';
import { AnimatedProgressBar } from '@/components/common/AnimatedProgressBar';

export default function RepaymentsPage() {
  const [data, setData] = useState<{
    obligations: any[];
    records: RepaymentRecord[];
    summary: {
      totalBorrowed: number;
      totalRepaid: number;
      totalOutstanding: number;
      activeCount: number;
      fullyRepaidCount: number;
    };
  } | null>(null);

  const [loading, setLoading] = useState(true);
  const [quickModalOpen, setQuickModalOpen] = useState(false);
  const [defaultQuickTab, setDefaultQuickTab] = useState<'advance' | 'repayment'>('repayment');

  // Repay action modal for a specific obligation
  const [repayTargetObligation, setRepayTargetObligation] = useState<any | null>(null);
  const [repayAmount, setRepayAmount] = useState('');
  const [repayDate, setRepayDate] = useState(new Date().toISOString().slice(0, 10));
  const [repayNotes, setRepayNotes] = useState('');
  const [repayLoading, setRepayLoading] = useState(false);
  const [repayError, setRepayError] = useState('');

  // Audit history modal for an obligation
  const [historyObligation, setHistoryObligation] = useState<any | null>(null);

  useEffect(() => {
    document.title = 'Repayment Manager | POCKMATE';
    loadRepayments();
    window.addEventListener('vault-data-updated', loadRepayments);
    return () => window.removeEventListener('vault-data-updated', loadRepayments);
  }, []);

  const loadRepayments = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/repayments');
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

  const handleOpenRepayModal = (obl: any) => {
    setRepayTargetObligation(obl);
    setRepayAmount(String(obl.remainingAmount)); // Default to remaining balance
    setRepayNotes('');
    setRepayError('');
  };

  const handleExecuteRepayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!repayTargetObligation) return;
    setRepayLoading(true);
    setRepayError('');

    try {
      const amt = Number(repayAmount);
      if (amt <= 0) throw new Error('Repayment amount must be positive');
      if (amt > repayTargetObligation.remainingAmount) {
        throw new Error(
          `Overpayment prevented: Cannot repay ₹${amt} against remaining balance of ₹${repayTargetObligation.remainingAmount}`
        );
      }

      const res = await fetch('/api/repayments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          obligationId: repayTargetObligation.id,
          sourceAccountId: repayTargetObligation.destinationAccountId,
          destinationAccountId: repayTargetObligation.sourceAccountId,
          amount: amt,
          date: repayDate,
          notes: repayNotes,
        }),
      });

      const json = await res.json();
      if (!json.success) throw new Error(json.error);

      setRepayTargetObligation(null);
      loadRepayments();
      window.dispatchEvent(new Event('vault-data-updated'));
    } catch (err: any) {
      setRepayError(err.message || 'Repayment failed');
    } finally {
      setRepayLoading(false);
    }
  };

  if (loading || !data) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-vault-brown border-t-vault-green rounded-full animate-spin" />
      </div>
    );
  }

  const { obligations, summary } = data;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-vault-brown">Repayment Manager</h1>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-vault-orange text-white uppercase tracking-wider">
              Core Feature
            </span>
          </div>
          <p className="text-xs text-vault-muted mt-1">
            Track money taken from one bank account and return it with precision, partial repayment linking, and zero expense distortion
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => { setDefaultQuickTab('advance'); setQuickModalOpen(true); }}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-vault-cream border border-vault-border text-vault-brown hover:bg-vault-creamLight text-xs font-semibold shadow-soft transition-all"
          >
            <Plus className="w-4 h-4 text-vault-orange" />
            <span>New Advance</span>
          </button>

          <button
            onClick={() => { setDefaultQuickTab('repayment'); setQuickModalOpen(true); }}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-vault-brown hover:bg-vault-brown-600 text-white text-xs font-semibold shadow-soft transition-all active:scale-95"
          >
            <HandCoins className="w-4 h-4 text-vault-green" />
            <span>Record Repayment</span>
          </button>
        </div>
      </div>

      {/* Mandatory Top Cards */}
      <motion.div
        variants={staggerContainer(0.04)}
        initial="hidden"
        animate="visible"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4"
      >
        <motion.div variants={fadeInUp} whileHover={subtleCardHover} className="bg-white rounded-3xl p-5 border border-vault-border shadow-soft">
          <span className="text-[10px] font-bold uppercase tracking-wider text-vault-subtle block mb-1">
            Total Borrowed / Advanced
          </span>
          <span className="text-xl sm:text-2xl font-bold font-mono text-vault-brown">
            {formatCurrency(summary.totalBorrowed, 'INR')}
          </span>
          <span className="text-[10px] text-vault-muted block mt-2">
            Across {obligations.length} total advances
          </span>
        </motion.div>

        <motion.div variants={fadeInUp} whileHover={subtleCardHover} className="bg-white rounded-3xl p-5 border border-vault-border shadow-soft">
          <span className="text-[10px] font-bold uppercase tracking-wider text-vault-subtle block mb-1">
            Total Already Repaid
          </span>
          <span className="text-xl sm:text-2xl font-bold font-mono text-emerald-700">
            {formatCurrency(summary.totalRepaid, 'INR')}
          </span>
          <span className="text-[10px] text-vault-muted block mt-2">
            Successfully returned to lenders
          </span>
        </motion.div>

        <motion.div variants={fadeInUp} whileHover={subtleCardHover} className="bg-vault-orange/10 rounded-3xl p-5 border border-vault-orange/30 shadow-soft">
          <span className="text-[10px] font-bold uppercase tracking-wider text-vault-orange block mb-1">
            Total Outstanding
          </span>
          <span className="text-xl sm:text-2xl font-bold font-mono text-vault-brown">
            {formatCurrency(summary.totalOutstanding, 'INR')}
          </span>
          <span className="text-[10px] text-vault-muted block mt-2">
            Remaining inter-bank obligations
          </span>
        </motion.div>

        <motion.div variants={fadeInUp} whileHover={subtleCardHover} className="bg-white rounded-3xl p-5 border border-vault-border shadow-soft">
          <span className="text-[10px] font-bold uppercase tracking-wider text-vault-subtle block mb-1">
            Active Repayments
          </span>
          <span className="text-xl sm:text-2xl font-bold font-mono text-vault-orange">
            {summary.activeCount}
          </span>
          <span className="text-[10px] text-vault-muted block mt-2">
            Pending / Partially Repaid
          </span>
        </motion.div>

        <motion.div variants={fadeInUp} whileHover={subtleCardHover} className="bg-white rounded-3xl p-5 border border-vault-border shadow-soft">
          <span className="text-[10px] font-bold uppercase tracking-wider text-vault-subtle block mb-1">
            Fully Repaid Obligations
          </span>
          <span className="text-xl sm:text-2xl font-bold font-mono text-vault-green">
            {summary.fullyRepaidCount}
          </span>
          <span className="text-[10px] text-vault-muted block mt-2">
            100% settled and closed
          </span>
        </motion.div>
      </motion.div>

      {/* Mandatory Detailed Table */}
      <div className="bg-white rounded-3xl border border-vault-border shadow-soft overflow-hidden">
        <div className="p-6 border-b border-vault-border">
          <h2 className="text-base font-bold text-vault-brown">Repayment Obligations Ledger</h2>
          <p className="text-xs text-vault-muted">
            Click any obligation to inspect individual repayment installments and audit history
          </p>
        </div>

        {obligations.length === 0 ? (
          <div className="py-20 text-center text-xs text-vault-subtle">
            No repayment obligations recorded. Create a repayable advance to track inter-bank obligations.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-vault-creamLight border-b border-vault-border text-vault-subtle uppercase text-[10px] tracking-wider select-none">
                <tr>
                  <th className="py-3 px-4">Lending Bank (Source)</th>
                  <th className="py-3 px-4">Borrowing Bank (Receiving)</th>
                  <th className="py-3 px-4 text-right">Original Amount</th>
                  <th className="py-3 px-4 text-right">Total Repaid</th>
                  <th className="py-3 px-4 text-right">Remaining</th>
                  <th className="py-3 px-4">Status & Progress</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-vault-border/50">
                {obligations.map(obl => {
                  const isFullyRepaid = obl.status === 'fully_repaid';

                  return (
                    <tr key={obl.id} className="hover:bg-vault-cream/30 transition-colors">
                      <td className="py-4 px-4 font-bold text-vault-brown whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <Building2 className="w-4 h-4 text-vault-green shrink-0" />
                          <div>
                            <span>{obl.sourceAccountName}</span>
                            <span className="text-[10px] text-vault-subtle block font-normal">
                              Advance Date: {obl.advanceDate}
                            </span>
                          </div>
                        </div>
                      </td>

                      <td className="py-4 px-4 font-semibold text-vault-brown whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <ArrowRight className="w-3.5 h-3.5 text-vault-subtle shrink-0" />
                          <span>{obl.destinationAccountName}</span>
                        </div>
                      </td>

                      <td className="py-4 px-4 text-right font-mono font-bold text-vault-brown whitespace-nowrap">
                        {formatCurrency(obl.originalAmount, obl.currency)}
                      </td>

                      <td className="py-4 px-4 text-right font-mono font-bold text-emerald-700 whitespace-nowrap">
                        {formatCurrency(obl.totalRepaid, obl.currency)}
                      </td>

                      <td className="py-4 px-4 text-right font-mono font-bold whitespace-nowrap">
                        <span className={isFullyRepaid ? 'text-vault-subtle' : 'text-vault-orange font-extrabold text-sm'}>
                          {formatCurrency(obl.remainingAmount, obl.currency)}
                        </span>
                      </td>

                      <td className="py-4 px-4 min-w-[140px]">
                        <div className="flex items-center justify-between text-[10px] font-bold mb-1">
                          <span className={
                            isFullyRepaid
                              ? 'text-vault-green'
                              : obl.status === 'partially_repaid'
                              ? 'text-amber-700'
                              : 'text-vault-orange'
                          }>
                            {isFullyRepaid ? 'Fully Repaid' : obl.status === 'partially_repaid' ? 'Partially Repaid' : 'Pending Repayment'}
                          </span>
                          <span className="font-mono text-vault-subtle">{obl.repaymentPercentage}%</span>
                        </div>
                        <AnimatedProgressBar
                          value={obl.repaymentPercentage}
                          barClassName={isFullyRepaid ? 'bg-vault-green' : 'bg-vault-orange'}
                          heightClass="h-1.5"
                          bgClass="bg-vault-border/60"
                          delay={0.15}
                          duration={0.75}
                        />
                      </td>

                      <td className="py-4 px-4 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => setHistoryObligation(obl)}
                            title="View Repayment Installment History"
                            className="p-1.5 rounded-xl bg-vault-cream hover:bg-vault-brown hover:text-white text-vault-brown text-xs transition-colors flex items-center gap-1 font-semibold"
                          >
                            <History className="w-3.5 h-3.5" />
                            <span className="hidden sm:inline">Audit ({obl.linkedRepayments?.length || 0})</span>
                          </button>

                          {!isFullyRepaid ? (
                            <button
                              onClick={() => handleOpenRepayModal(obl)}
                              className="px-3 py-1.5 rounded-xl bg-vault-brown hover:bg-vault-brown-600 text-white text-xs font-semibold shadow-soft transition-all active:scale-95"
                            >
                              Repay
                            </button>
                          ) : (
                            <span className="text-[11px] font-semibold text-vault-green flex items-center gap-1">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>Settled</span>
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Record Repayment Modal */}
      {repayTargetObligation && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-vault-brown/50 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl p-6 border border-vault-border shadow-dropdown w-full max-w-md space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-vault-border">
              <div>
                <h3 className="font-bold text-base text-vault-brown">Record Repayment</h3>
                <p className="text-xs text-vault-muted">Return funds to lending bank account</p>
              </div>
              <button onClick={() => setRepayTargetObligation(null)} className="p-1 text-vault-subtle hover:text-vault-brown">
                <X className="w-5 h-5" />
              </button>
            </div>

            {repayError && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
                <span>{repayError}</span>
              </div>
            )}

            <div className="p-3 rounded-2xl bg-vault-cream/50 border border-vault-border text-xs space-y-1">
              <div className="flex justify-between">
                <span className="text-vault-muted">Repay from (Borrower):</span>
                <span className="font-bold text-vault-brown">{repayTargetObligation.destinationAccountName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-vault-muted">Return to (Lender):</span>
                <span className="font-bold text-vault-brown">{repayTargetObligation.sourceAccountName}</span>
              </div>
              <div className="flex justify-between pt-1 border-t border-vault-border/60">
                <span className="text-vault-muted">Outstanding Remaining:</span>
                <span className="font-mono font-bold text-vault-orange">
                  {formatCurrency(repayTargetObligation.remainingAmount, repayTargetObligation.currency)}
                </span>
              </div>
            </div>

            <form onSubmit={handleExecuteRepayment} className="space-y-3 pt-1">
              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="text-xs font-semibold text-vault-brown">Repayment Amount *</label>
                  <button
                    type="button"
                    onClick={() => setRepayAmount(String(repayTargetObligation.remainingAmount))}
                    className="text-[10px] text-vault-green font-bold hover:underline"
                  >
                    Repay Full ({formatCurrency(repayTargetObligation.remainingAmount, repayTargetObligation.currency)})
                  </button>
                </div>
                <input
                  type="number"
                  step="0.01"
                  required
                  max={repayTargetObligation.remainingAmount}
                  value={repayAmount}
                  onChange={e => setRepayAmount(e.target.value)}
                  className="w-full text-sm px-3.5 py-2.5 rounded-xl border border-vault-border focus:border-vault-brown focus:outline-none font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-vault-brown mb-1">Repayment Date *</label>
                <input
                  type="date"
                  required
                  value={repayDate}
                  onChange={e => setRepayDate(e.target.value)}
                  className="w-full text-sm px-3.5 py-2.5 rounded-xl border border-vault-border focus:border-vault-brown focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-vault-brown mb-1">Notes / Memo</label>
                <input
                  type="text"
                  value={repayNotes}
                  onChange={e => setRepayNotes(e.target.value)}
                  placeholder="e.g. Returned ₹4,000 partial installment"
                  className="w-full text-sm px-3.5 py-2.5 rounded-xl border border-vault-border focus:border-vault-brown focus:outline-none"
                />
              </div>

              <div className="pt-3 flex items-center justify-end gap-3 border-t border-vault-border">
                <button
                  type="button"
                  onClick={() => setRepayTargetObligation(null)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-vault-muted"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={repayLoading}
                  className="px-5 py-2 rounded-xl bg-vault-brown text-white text-xs font-semibold hover:bg-vault-brown-600 transition-colors shadow-soft"
                >
                  {repayLoading ? 'Processing...' : 'Confirm Repayment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Installment History Audit Modal */}
      {historyObligation && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-vault-brown/50 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl p-6 border border-vault-border shadow-dropdown w-full max-w-lg space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-vault-border">
              <div>
                <h3 className="font-bold text-base text-vault-brown">Repayment Audit Trail</h3>
                <p className="text-xs text-vault-muted">
                  {historyObligation.sourceAccountName} ← {historyObligation.destinationAccountName}
                </p>
              </div>
              <button onClick={() => setHistoryObligation(null)} className="p-1 text-vault-subtle hover:text-vault-brown">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2 p-3 rounded-2xl bg-vault-cream/50 border border-vault-border text-center text-xs">
              <div>
                <span className="text-[10px] text-vault-subtle block">Original Advance</span>
                <span className="font-bold font-mono text-vault-brown">
                  {formatCurrency(historyObligation.originalAmount, historyObligation.currency)}
                </span>
              </div>
              <div>
                <span className="text-[10px] text-vault-subtle block">Total Repaid</span>
                <span className="font-bold font-mono text-emerald-700">
                  {formatCurrency(historyObligation.totalRepaid, historyObligation.currency)}
                </span>
              </div>
              <div>
                <span className="text-[10px] text-vault-subtle block">Remaining Owed</span>
                <span className="font-bold font-mono text-vault-orange">
                  {formatCurrency(historyObligation.remainingAmount, historyObligation.currency)}
                </span>
              </div>
            </div>

            <div className="space-y-2">
              <span className="text-xs font-bold text-vault-brown block">Linked Repayment Transactions</span>
              {(!historyObligation.linkedRepayments || historyObligation.linkedRepayments.length === 0) ? (
                <p className="text-xs text-vault-subtle py-4 text-center">No repayments recorded yet for this advance.</p>
              ) : (
                <div className="divide-y divide-vault-border/60 max-h-56 overflow-y-auto">
                  {historyObligation.linkedRepayments.map((r: any, idx: number) => (
                    <div key={r.id} className="py-2.5 flex items-center justify-between text-xs">
                      <div>
                        <span className="font-semibold text-vault-brown block">
                          Installment #{idx + 1}
                        </span>
                        <span className="text-[10px] text-vault-subtle font-mono">
                          {r.repaymentDate} {r.notes ? `• ${r.notes}` : ''}
                        </span>
                      </div>
                      <span className="font-bold font-mono text-emerald-700">
                        +{formatCurrency(r.amount, historyObligation.currency)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <button
              onClick={() => setHistoryObligation(null)}
              className="w-full py-2.5 rounded-xl bg-vault-brown text-white text-xs font-semibold hover:bg-vault-brown-600 transition-colors"
            >
              Close Audit
            </button>
          </div>
        </div>
      )}

      <QuickActionsModal
        isOpen={quickModalOpen}
        onClose={() => setQuickModalOpen(false)}
        defaultTab={defaultQuickTab}
        onSuccess={loadRepayments}
      />
    </div>
  );
}
