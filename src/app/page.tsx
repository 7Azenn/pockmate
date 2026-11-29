'use client';

import React, { useState, useEffect } from 'react';
import { TopSummaryCards } from '@/components/dashboard/TopSummaryCards';
import { BankAccountCards } from '@/components/dashboard/BankAccountCards';
import { AutoPayWidget } from '@/components/dashboard/AutoPayWidget';
import { FinancialCharts } from '@/components/dashboard/FinancialCharts';
import { RecentActivity } from '@/components/dashboard/RecentActivity';
import {
  ShieldCheck,
  RefreshCw,
  Plus,
  ArrowRight,
  TrendingUp,
  AlertTriangle,
  Sparkles,
} from 'lucide-react';
import { FinancialSummary, AccountLedgerSummary, Transaction, RepaymentObligation } from '@/lib/types';
import { motion } from 'framer-motion';
import { fadeInUp } from '@/lib/animations';
import { useAuth } from '@/context/AuthContext';
import { DemoGuidedTourSlides } from '@/components/dashboard/DemoGuidedTourSlides';

export default function DashboardPage() {
  const { user } = useAuth();
  const [summary, setSummary] = useState<FinancialSummary | null>(null);
  const [accounts, setAccounts] = useState<AccountLedgerSummary[]>([]);
  const [recentTransactions, setRecentTransactions] = useState<Transaction[]>([]);
  const [activeObligations, setActiveObligations] = useState<RepaymentObligation[]>([]);
  const [analyticsData, setAnalyticsData] = useState<any>(null);
  const [range, setRange] = useState('last6m');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [isDemo, setIsDemo] = useState(false);
  const [showTour, setShowTour] = useState(true);

  useEffect(() => {
    document.title = 'Dashboard | POCKMATE';
    loadDashboardData();

    const handleUpdate = () => {
      loadDashboardData();
    };

    window.addEventListener('vault-data-updated', handleUpdate);
    return () => window.removeEventListener('vault-data-updated', handleUpdate);
  }, [range]);

  const loadDashboardData = async () => {
    try {
      setRefreshing(true);
      const [sumRes, anaRes] = await Promise.all([
        fetch('/api/summary'),
        fetch(`/api/analytics?range=${range}`),
      ]);

      const sumJson = await sumRes.json();
      const anaJson = await anaRes.json();

      if (sumJson.success && sumJson.data) {
        setSummary(sumJson.data.summary);
        setAccounts(sumJson.data.accounts || []);
        setRecentTransactions(sumJson.data.recentTransactions || []);
        setActiveObligations(sumJson.data.activeObligations || []);
        setIsDemo(!!sumJson.data.settings?.isDemoData);
      }

      if (anaJson.success && anaJson.data) {
        setAnalyticsData(anaJson.data);
      }
    } catch (err) {
      console.error('Failed to load dashboard data:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  if (loading || !summary) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center space-y-3">
        <div className="w-10 h-10 border-4 border-vault-brown border-t-vault-green rounded-full animate-spin" />
        <p className="text-xs font-semibold text-vault-muted uppercase tracking-wider">
          Reconciling Multi-Bank Ledger...
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Dashboard Top Banner */}
      <motion.div
        variants={fadeInUp}
        initial="hidden"
        animate="visible"
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-vault-brown">Student Financial Command</h1>
            {isDemo && (
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 uppercase tracking-wider border border-amber-200">
                Demo Preview Mode
              </span>
            )}
          </div>
          <p className="text-xs text-vault-muted mt-1">
            Pocket money, daily canteen UPI, study materials, and inter-bank advance tracking across your 5 banks
          </p>
        </div>

        <div className="flex items-center gap-2">
          {(!showTour || (user?.username !== 'ankit' && user?.id !== 'usr-ankit')) && (
            <button
              onClick={() => setShowTour(true)}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-vault-cream hover:bg-vault-cream/80 border border-vault-border text-xs font-semibold text-vault-brown shadow-soft transition-all active:scale-95"
            >
              <Sparkles className="w-3.5 h-3.5 text-vault-orange" />
              <span>How to Use? (Tour)</span>
            </button>
          )}

          <button
            onClick={() => loadDashboardData()}
            disabled={refreshing}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-vault-border text-xs font-semibold text-vault-brown hover:bg-vault-cream shadow-soft transition-all active:scale-95 disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-vault-muted ${refreshing ? 'animate-spin' : ''}`} />
            <span>{refreshing ? 'Syncing...' : 'Sync Ledger'}</span>
          </button>
        </div>
      </motion.div>

      {/* Animated Student Walkthrough Tour Slides (for Demo User Ankit) */}
      {showTour && (user?.username === 'ankit' || user?.id === 'usr-ankit' || isDemo) && (
        <DemoGuidedTourSlides
          userName={user?.fullName || 'Ankit Kumar'}
          onDismiss={() => setShowTour(false)}
        />
      )}

      {/* Demo Warning Banner if active */}
      {isDemo && !showTour && (
        <div className="p-4 rounded-2xl bg-amber-50/80 border border-amber-200/80 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
            <div>
              <p className="text-xs font-bold text-amber-900">Demo Data Active</p>
              <p className="text-xs text-amber-700">
                Sample multi-bank transactions are currently loaded for preview. You can clear them anytime from Settings.
              </p>
            </div>
          </div>
          <a
            href="/settings"
            className="text-xs font-bold px-3 py-1.5 rounded-xl bg-amber-200/60 hover:bg-amber-200 text-amber-900 whitespace-nowrap transition-colors"
          >
            Manage Data
          </a>
        </div>
      )}

      {/* 1. Top Financial Summary Cards */}
      <TopSummaryCards summary={summary} />

      {/* 2. Bank Account Overview Cards */}
      <BankAccountCards accounts={accounts} />

      {/* 2.5 Monthly Auto-Pay & Mandates Widget */}
      <AutoPayWidget
        baseCurrency={summary.currency}
        onRefresh={() => loadDashboardData()}
      />

      {/* 3. Financial Charts & Trends */}
      {analyticsData && (
        <FinancialCharts
          data={analyticsData}
          range={range}
          onRangeChange={setRange}
          baseCurrency={summary.currency}
        />
      )}

      {/* 4. Recent Transactions & Repayment Obligations */}
      <RecentActivity
        transactions={recentTransactions}
        activeObligations={activeObligations}
        baseCurrency={summary.currency}
      />
    </div>
  );
}
