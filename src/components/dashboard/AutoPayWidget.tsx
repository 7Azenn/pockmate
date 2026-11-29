'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Zap,
  Utensils,
  Smartphone,
  ChevronRight,
  ShieldCheck,
  CheckCircle2,
  Calendar,
  Wallet,
  RotateCw,
} from 'lucide-react';
import { RecurringTransaction, Currency } from '@/lib/types';
import { formatCurrency, formatDate } from '@/lib/utils';
import { motion } from 'framer-motion';
import { staggerContainer, fadeInUp, subtleCardHover } from '@/lib/animations';

interface AutoPayWidgetProps {
  baseCurrency?: Currency;
  onRefresh?: () => void;
}

export function AutoPayWidget({ baseCurrency = 'INR', onRefresh }: AutoPayWidgetProps) {
  const [items, setItems] = useState<RecurringTransaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [executingId, setExecutingId] = useState<string | null>(null);
  const [batchExecuting, setBatchExecuting] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    loadRecurring();
  }, []);

  const loadRecurring = async () => {
    try {
      const res = await fetch('/api/recurring');
      const json = await res.json();
      if (json.success && json.data) {
        setItems(json.data);
      }
    } catch (e) {
      console.error('Failed to load recurring items in widget:', e);
    } finally {
      setLoading(false);
    }
  };

  const handleExecuteSingle = async (id: string, title: string) => {
    setExecutingId(id);
    try {
      const res = await fetch('/api/recurring/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      });
      const json = await res.json();
      if (json.success) {
        setToast(`Debited ₹${json.data.transaction.amount} for ${title}. Next cycle: ${json.data.nextOccurrence}`);
        loadRecurring();
        if (onRefresh) onRefresh();
        window.dispatchEvent(new Event('vault-data-updated'));
        setTimeout(() => setToast(null), 4000);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setExecutingId(null);
    }
  };

  const handleBatchExecute = async () => {
    if (!confirm('Run all active student Auto-Pay mandates now (Mess fee + dual SIM recharges)?')) return;
    setBatchExecuting(true);
    try {
      const res = await fetch('/api/recurring/execute-due', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ autoOnly: true }),
      });
      const json = await res.json();
      if (json.success) {
        setToast(`Successfully processed ${json.data.count} Auto-Pay mandates totaling ₹${json.data.totalAmount}!`);
        loadRecurring();
        if (onRefresh) onRefresh();
        window.dispatchEvent(new Event('vault-data-updated'));
        setTimeout(() => setToast(null), 4500);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setBatchExecuting(false);
    }
  };

  // Filter auto-pay expenses
  const autoPayDebits = items.filter(i => i.type === 'expense' && i.status === 'active');
  const totalMonthlyCommitment = autoPayDebits
    .filter(i => i.frequency === 'monthly')
    .reduce((sum, item) => sum + item.amount, 0);

  if (loading) {
    return (
      <div className="bg-white rounded-3xl p-6 border border-vault-border shadow-soft animate-pulse min-h-[160px] flex items-center justify-center">
        <span className="text-xs text-vault-muted font-medium">Checking active auto-pay mandates...</span>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-3xl p-6 border border-vault-border shadow-soft">
      {/* Toast Alert */}
      {toast && (
        <div className="mb-4 p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-bold flex items-center gap-2 animate-fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-vault-green/20 text-vault-green-700 flex items-center justify-center">
            <Zap className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold text-vault-brown">Monthly Auto-Pay & Mandates</h3>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 uppercase tracking-wider">
                {autoPayDebits.length} Active
              </span>
            </div>
            <p className="text-xs text-vault-muted">
              Fixed student commitments: Mess fee (₹3,300) + dual recharges (₹349+₹349)
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleBatchExecute}
            disabled={batchExecuting || autoPayDebits.length === 0}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-vault-brown hover:bg-vault-brown-600 text-white text-xs font-semibold shadow-soft transition-all active:scale-95 disabled:opacity-50"
          >
            <RotateCw className={`w-3.5 h-3.5 ${batchExecuting ? 'animate-spin' : ''}`} />
            <span>{batchExecuting ? 'Executing...' : 'Run Due Auto-Pay'}</span>
          </button>

          <Link
            href="/recurring"
            className="text-xs font-semibold text-vault-brown hover:text-vault-green flex items-center gap-0.5 px-2.5 py-1.5 rounded-xl border border-vault-border hover:bg-vault-cream transition-colors"
          >
            <span>Manage</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* Items List */}
      <motion.div
        variants={staggerContainer(0.06)}
        initial="hidden"
        animate="visible"
        className="grid grid-cols-1 md:grid-cols-3 gap-4"
      >
        {autoPayDebits.map(item => {
          const isMess = item.id.includes('mess') || item.title.toLowerCase().includes('mess');
          const isSIM1 = item.id.includes('jio') || item.title.includes('SIM 1');
          const isSIM2 = item.id.includes('airtel') || item.title.includes('SIM 2');

          return (
            <motion.div
              key={item.id}
              variants={fadeInUp}
              whileHover={subtleCardHover}
              className="p-4 rounded-2xl bg-vault-cream/40 border border-vault-border/80 flex flex-col justify-between hover:border-vault-green/40 transition-colors"
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2">
                    <div
                      className={`w-7 h-7 rounded-xl flex items-center justify-center shrink-0 ${
                        isMess
                          ? 'bg-amber-100 text-amber-800'
                          : isSIM1
                          ? 'bg-blue-100 text-blue-800'
                          : isSIM2
                          ? 'bg-red-100 text-red-800'
                          : 'bg-vault-green/20 text-vault-green'
                      }`}
                    >
                      {isMess ? <Utensils className="w-3.5 h-3.5" /> : <Smartphone className="w-3.5 h-3.5" />}
                    </div>
                    <span className="font-bold text-xs text-vault-brown line-clamp-1">{item.title}</span>
                  </div>

                  <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 shrink-0 uppercase tracking-wider">
                    Auto
                  </span>
                </div>

                <div className="my-2">
                  <span className="text-xl font-bold font-mono text-vault-orange">
                    -{formatCurrency(item.amount, baseCurrency)}
                  </span>
                  <span className="text-[10px] text-vault-subtle block mt-0.5">
                    {item.notes || 'Monthly recurring cycle'}
                  </span>
                </div>
              </div>

              <div className="pt-2 border-t border-vault-border/60 flex items-center justify-between text-[11px]">
                <div className="flex items-center gap-1 text-vault-subtle">
                  <Calendar className="w-3 h-3" />
                  <span>Next: {formatDate(item.nextOccurrence)}</span>
                </div>

                <button
                  onClick={() => handleExecuteSingle(item.id, item.title)}
                  disabled={executingId === item.id}
                  className="text-[10px] font-bold text-vault-brown hover:text-vault-green active:scale-95 disabled:opacity-50"
                >
                  {executingId === item.id ? 'Debiting...' : 'Debit Now'}
                </button>
              </div>
            </motion.div>
          );
        })}
      </motion.div>

      {/* Footer Summary Strip */}
      <div className="mt-4 pt-3.5 border-t border-vault-border/70 flex flex-col sm:flex-row sm:items-center justify-between text-xs gap-2">
        <div className="flex items-center gap-2 text-vault-muted">
          <ShieldCheck className="w-4 h-4 text-vault-green shrink-0" />
          <span>
            Total monthly committed obligations:{' '}
            <strong className="text-vault-brown font-mono font-bold">
              {formatCurrency(totalMonthlyCommitment, baseCurrency)}
            </strong>{' '}
            (leaves ~₹2,002 discretionary from ₹6,000 allowance)
          </span>
        </div>

        <Link
          href="/recurring"
          className="text-vault-brown font-bold hover:text-vault-green flex items-center gap-1 shrink-0 self-end sm:self-auto"
        >
          <span>View Mandate Rules</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
}
