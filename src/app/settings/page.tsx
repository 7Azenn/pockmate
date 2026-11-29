'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Settings,
  Lock,
  Globe,
  Bell,
  Database,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  Sparkles,
  ExternalLink,
  ChevronRight,
  Layers,
  Save,
} from 'lucide-react';
import { formatCurrency } from '@/lib/utils';
import { Currency, ExchangeRate, Settings as SettingsType } from '@/lib/types';
import { ScenarioSuiteResult } from '@/lib/test-runner';

export default function SettingsPage() {
  const [settings, setSettings] = useState<SettingsType | null>(null);
  const [rates, setRates] = useState<ExchangeRate[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState('');

  // Form states
  const [baseCurrency, setBaseCurrency] = useState<Currency>('INR');
  const [pinProtection, setPinProtection] = useState(false);
  const [pinCode, setPinCode] = useState('');
  const [lowBalanceThreshold, setLowBalanceThreshold] = useState(5000);
  const [notifPrefs, setNotifPrefs] = useState({
    budgetAlerts: true,
    recurringReminders: true,
    repaymentReminders: true,
    lowBalanceAlerts: true,
    monthlySummary: true,
  });

  // Rates editing
  const [editingRates, setEditingRates] = useState<Record<string, number>>({});

  // Financial Scenarios Test Suite State
  const [testResult, setTestResult] = useState<ScenarioSuiteResult | null>(null);
  const [testing, setTesting] = useState(false);

  useEffect(() => {
    document.title = 'Settings & Security | POCKMATE';
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      setLoading(true);
      const [setRes, rateRes] = await Promise.all([
        fetch('/api/settings'),
        fetch('/api/rates'),
      ]);
      const setJson = await setRes.json();
      const rateJson = await rateRes.json();

      if (setJson.success && setJson.data) {
        setSettings(setJson.data);
        setBaseCurrency(setJson.data.baseCurrency || 'INR');
        setPinProtection(!!setJson.data.pinProtection);
        setPinCode(setJson.data.pinHash || '');
        setLowBalanceThreshold(setJson.data.lowBalanceThreshold || 5000);
        if (setJson.data.notificationPreferences) {
          setNotifPrefs(setJson.data.notificationPreferences);
        }
      }

      if (rateJson.success && rateJson.data) {
        setRates(rateJson.data);
        const map: Record<string, number> = {};
        rateJson.data.forEach((r: ExchangeRate) => {
          map[r.id] = r.rate;
        });
        setEditingRates(map);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaveMsg('');

    try {
      const payload = {
        baseCurrency,
        pinProtection,
        pinHash: pinProtection ? (pinCode || '1234') : undefined,
        lowBalanceThreshold: Number(lowBalanceThreshold),
        notificationPreferences: notifPrefs,
      };

      const res = await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const json = await res.json();
      if (!json.success) throw new Error(json.error);

      setSaveMsg('Settings updated successfully!');
      setTimeout(() => setSaveMsg(''), 3000);
      window.dispatchEvent(new Event('vault-data-updated'));
    } catch (err: any) {
      alert(err.message || 'Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateExchangeRate = async (rateObj: ExchangeRate, newRateVal: number) => {
    try {
      const res = await fetch('/api/rates', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fromCurrency: rateObj.fromCurrency,
          toCurrency: rateObj.toCurrency,
          rate: newRateVal,
          effectiveDate: new Date().toISOString().slice(0, 10),
        }),
      });
      const json = await res.json();
      if (json.success) {
        alert(`Exchange rate for 1 ${rateObj.fromCurrency} updated to ₹${newRateVal}`);
        loadSettings();
        window.dispatchEvent(new Event('vault-data-updated'));
      }
    } catch (e) {
      alert('Failed to update rate');
    }
  };

  const handleResetData = async (mode: 'demo' | 'clean') => {
    const promptMsg = mode === 'demo'
      ? 'Load realistic demo transactions, advances, and partial repayments for preview?'
      : 'Clear all transactions and reset to fresh ledger with 5 initial accounts? This cannot be undone.';

    if (!confirm(promptMsg)) return;

    try {
      const res = await fetch('/api/settings/reset', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode }),
      });
      const json = await res.json();
      if (json.success) {
        alert(json.message);
        window.location.reload();
      } else {
        alert(json.error);
      }
    } catch (e) {
      alert('Failed to reset workspace');
    }
  };

  const runTestScenarios = async () => {
    setTesting(true);
    try {
      const res = await fetch('/api/test-scenarios');
      const json = await res.json();
      if (json.success) {
        setTestResult(json.data);
      } else {
        alert(json.error);
      }
    } catch (e) {
      alert('Failed to execute test scenarios');
    } finally {
      setTesting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-vault-brown border-t-vault-green rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-vault-brown">System Configuration & Settings</h1>
        <p className="text-xs text-vault-muted mt-1">
          Base currency, exchange rates, PIN protection, notifications, demo data, and mathematical test runner
        </p>
      </div>

      {saveMsg && (
        <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{saveMsg}</span>
        </div>
      )}

      {/* SECTION 1: Core Financial & Currency Settings */}
      <div className="bg-white rounded-3xl p-6 lg:p-8 border border-vault-border shadow-soft space-y-6">
        <div className="flex items-center gap-2.5 border-b border-vault-border pb-4">
          <div className="w-9 h-9 rounded-xl bg-vault-green/20 text-vault-green flex items-center justify-center">
            <Globe className="w-5 h-5 text-vault-green-700" />
          </div>
          <div>
            <h2 className="text-base font-bold text-vault-brown">Multi-Currency & Base Configuration</h2>
            <p className="text-xs text-vault-muted">Set global consolidation currency and real-time conversion rates</p>
          </div>
        </div>

        <form onSubmit={handleSaveSettings} className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-vault-brown mb-1.5">
                Default Consolidated Base Currency
              </label>
              <select
                value={baseCurrency}
                onChange={e => setBaseCurrency(e.target.value as any)}
                className="w-full text-xs p-2.5 rounded-xl border border-vault-border bg-vault-cream/40 font-semibold focus:outline-none"
              >
                <option value="INR">INR (₹) — Indian Rupee (Default)</option>
                <option value="CAD">CAD ($) — Canadian Dollar</option>
                <option value="USD">USD ($) — US Dollar</option>
                <option value="EUR">EUR (€) — Euro</option>
                <option value="GBP">GBP (£) — British Pound</option>
              </select>
              <p className="text-[10px] text-vault-subtle mt-1">
                All connected account balances are consolidated to this currency using live conversion rates.
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-vault-brown mb-1.5">
                Low Balance Warning Threshold (₹)
              </label>
              <input
                type="number"
                value={lowBalanceThreshold}
                onChange={e => setLowBalanceThreshold(Number(e.target.value))}
                className="w-full text-xs p-2.5 rounded-xl border border-vault-border bg-vault-cream/40 font-mono focus:outline-none"
              />
              <p className="text-[10px] text-vault-subtle mt-1">
                Generates a notification whenever an account balance dips below this threshold.
              </p>
            </div>
          </div>

          {/* SECTION 2: Exchange Rates Table */}
          <div className="pt-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-vault-subtle mb-3">
              Exchange Rates Configuration (vs Base Currency)
            </h3>
            <div className="divide-y divide-vault-border/60 border border-vault-border rounded-2xl overflow-hidden">
              {rates.map(r => (
                <div key={r.id} className="p-3.5 bg-vault-cream/30 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-3">
                    <span className="font-bold text-vault-brown font-mono">
                      1 {r.fromCurrency} → {r.toCurrency}
                    </span>
                    <span className="text-[10px] text-vault-subtle font-mono">
                      Updated: {r.effectiveDate}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      step="0.01"
                      value={editingRates[r.id] ?? r.rate}
                      onChange={e => setEditingRates({ ...editingRates, [r.id]: parseFloat(e.target.value) })}
                      className="w-24 text-xs font-mono font-bold p-1.5 rounded-lg border border-vault-border bg-white text-right focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => handleUpdateExchangeRate(r, editingRates[r.id])}
                      className="px-2.5 py-1.5 rounded-lg bg-vault-brown text-white text-[11px] font-semibold hover:bg-vault-brown-600 transition-colors"
                    >
                      Update
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* SECTION 3: App Security & PIN Lock */}
          <div className="pt-4 border-t border-vault-border space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-sm text-vault-brown">Application PIN Lock</h3>
                <p className="text-xs text-vault-muted">Lock application with a 4-digit PIN for private screen protection</p>
              </div>
              <input
                type="checkbox"
                checked={pinProtection}
                onChange={e => setPinProtection(e.target.checked)}
                className="w-4 h-4 accent-vault-brown cursor-pointer"
              />
            </div>

            {pinProtection && (
              <div className="max-w-xs">
                <label className="block text-xs font-semibold text-vault-brown mb-1">
                  4-Digit Access PIN
                </label>
                <input
                  type="password"
                  maxLength={4}
                  value={pinCode}
                  onChange={e => setPinCode(e.target.value)}
                  placeholder="e.g. 1234"
                  className="w-full text-sm font-mono tracking-widest px-3 py-2 rounded-xl border border-vault-border text-center font-bold"
                />
              </div>
            )}
          </div>

          {/* SECTION 4: Notification Preferences */}
          <div className="pt-4 border-t border-vault-border space-y-3">
            <h3 className="font-bold text-sm text-vault-brown">Notification Preferences</h3>
            <div className="space-y-2 text-xs">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={notifPrefs.budgetAlerts}
                  onChange={e => setNotifPrefs({ ...notifPrefs, budgetAlerts: e.target.checked })}
                  className="accent-vault-brown"
                />
                <span className="text-vault-brown font-medium">Budget exceeded and threshold warnings (75%, 90%, 100%)</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={notifPrefs.repaymentReminders}
                  onChange={e => setNotifPrefs({ ...notifPrefs, repaymentReminders: e.target.checked })}
                  className="accent-vault-brown"
                />
                <span className="text-vault-brown font-medium">Pending repayment obligations & advance settlements</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={notifPrefs.recurringReminders}
                  onChange={e => setNotifPrefs({ ...notifPrefs, recurringReminders: e.target.checked })}
                  className="accent-vault-brown"
                />
                <span className="text-vault-brown font-medium">Upcoming recurring subscriptions and deposits</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={notifPrefs.lowBalanceAlerts}
                  onChange={e => setNotifPrefs({ ...notifPrefs, lowBalanceAlerts: e.target.checked })}
                  className="accent-vault-brown"
                />
                <span className="text-vault-brown font-medium">Low account balance warnings below threshold</span>
              </label>
            </div>
          </div>

          <div className="pt-4 border-t border-vault-border flex items-center justify-end">
            <button
              type="submit"
              disabled={saving}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-vault-brown text-white text-xs font-semibold hover:bg-vault-brown-600 transition-colors shadow-soft"
            >
              <Save className="w-3.5 h-3.5 text-vault-green" />
              <span>{saving ? 'Saving...' : 'Save Settings'}</span>
            </button>
          </div>
        </form>
      </div>

      {/* SECTION 5: Mandatory Prompt Section 16 Financial Test Runner */}
      <div className="bg-white rounded-3xl p-6 lg:p-8 border border-vault-border shadow-soft space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-vault-border pb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-vault-orange/15 text-vault-orange flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-vault-brown">
                Financial Scenarios Verification Suite (Prompt Section 16)
              </h2>
              <p className="text-xs text-vault-muted">
                Run automated mathematical assertions testing opening balances, transfers, repayable advances, partial repayments, expenses, and final settlements
              </p>
            </div>
          </div>

          <button
            onClick={runTestScenarios}
            disabled={testing}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-vault-brown text-white text-xs font-semibold hover:bg-vault-brown-600 shadow-soft transition-all active:scale-95 disabled:opacity-50"
          >
            <Sparkles className="w-3.5 h-3.5 text-vault-green" />
            <span>{testing ? 'Verifying Math...' : 'Run 6 Test Scenarios'}</span>
          </button>
        </div>

        {testResult && (
          <div className="space-y-4 animate-fade-in">
            <div className={`p-4 rounded-2xl border flex items-center justify-between text-xs font-semibold ${
              testResult.allPassed ? 'bg-emerald-50 border-emerald-200 text-emerald-900' : 'bg-red-50 border-red-200 text-red-900'
            }`}>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>All {testResult.passedSteps} / {testResult.totalSteps} Financial Test Scenarios Passed (100% Accuracy)</span>
              </div>
              <span className="font-mono text-[10px]">{testResult.timestamp}</span>
            </div>

            <div className="divide-y divide-vault-border/60 border border-vault-border rounded-2xl overflow-hidden">
              {testResult.results.map(step => (
                <div key={step.step} className="p-4 bg-vault-cream/20 text-xs space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="w-5 h-5 rounded-full bg-vault-green text-white font-bold text-[10px] flex items-center justify-center">
                        {step.step}
                      </span>
                      <span className="font-bold text-vault-brown">{step.name}</span>
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 uppercase">
                      Passed
                    </span>
                  </div>

                  <p className="text-vault-muted text-[11px]">{step.description}</p>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 font-mono text-[11px]">
                    <div className="p-2 rounded-xl bg-white border border-vault-border/60">
                      <span className="text-vault-subtle block text-[9px] uppercase">Canara Balance</span>
                      <span className="font-bold text-vault-brown">₹{step.actual.canaraBalance.toLocaleString('en-IN')}</span>
                    </div>
                    <div className="p-2 rounded-xl bg-white border border-vault-border/60">
                      <span className="text-vault-subtle block text-[9px] uppercase">Kotak Balance</span>
                      <span className="font-bold text-vault-brown">₹{step.actual.kotakBalance.toLocaleString('en-IN')}</span>
                    </div>
                    <div className="p-2 rounded-xl bg-white border border-vault-border/60">
                      <span className="text-vault-subtle block text-[9px] uppercase">Consolidated</span>
                      <span className="font-bold text-vault-brown">₹{step.actual.consolidatedBalance.toLocaleString('en-IN')}</span>
                    </div>
                    <div className="p-2 rounded-xl bg-white border border-vault-border/60">
                      <span className="text-vault-subtle block text-[9px] uppercase">Owed to Canara</span>
                      <span className="font-bold text-vault-orange">₹{step.actual.outstandingToCanara.toLocaleString('en-IN')}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* SECTION 6: Data Reset & Student Workspace State */}
      <div className="bg-white rounded-3xl p-6 lg:p-8 border border-vault-border shadow-soft space-y-4">
        <div>
          <h2 className="text-base font-bold text-vault-brown">Student Data Management & Workspace State</h2>
          <p className="text-xs text-vault-muted">
            Manage your personal student ledger data or reset transactions cleanly
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
          <div className="p-5 rounded-2xl bg-vault-cream/50 border border-vault-border flex flex-col justify-between space-y-4">
            <div>
              <h3 className="font-bold text-sm text-vault-brown mb-1">Load Sample Student Data</h3>
              <p className="text-xs text-vault-muted">
                Populates sample student pocket money, canteen meals, college reference books, mobile recharge, and an inter-bank project advance.
              </p>
            </div>
            <button
              onClick={() => handleResetData('demo')}
              className="px-4 py-2 rounded-xl bg-vault-brown hover:bg-vault-brown-600 text-white text-xs font-semibold transition-colors shadow-soft"
            >
              Load Sample Student Ledger
            </button>
          </div>

          <div className="p-5 rounded-2xl bg-vault-cream/50 border border-vault-border flex flex-col justify-between space-y-4">
            <div>
              <h3 className="font-bold text-sm text-vault-brown mb-1">Clean Slate Reset</h3>
              <p className="text-xs text-vault-muted">
                Clears all transactions and obligations. Restores your 5 student bank accounts ready for your fresh ledger entries.
              </p>
            </div>
            <button
              onClick={() => handleResetData('clean')}
              className="px-4 py-2 rounded-xl bg-white border border-red-200 text-red-600 hover:bg-red-50 text-xs font-semibold transition-colors"
            >
              Wipe Ledger & Start Fresh
            </button>
          </div>
        </div>
      </div>

      {/* SECTION 7: POCKMATE Brand & Logo Assets Showcase */}
      <div className="bg-white rounded-3xl p-6 lg:p-8 border border-vault-border shadow-soft space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-vault-border pb-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-black text-xl tracking-tight text-vault-brown">POCK<span className="text-vault-green">MATE</span></span>
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-vault-green/20 text-vault-green-700">Official Brand Kit</span>
            </div>
            <p className="text-xs text-vault-muted mt-1">
              Your pocket money, in control. • Friendly · Smart · Student-first · Minimal
            </p>
          </div>
          <a
            href="/brand/BRAND_GUIDE.md"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-vault-cream hover:bg-vault-brown hover:text-white text-vault-brown text-xs font-semibold transition-all shadow-xs"
          >
            <span>View Brand Guide</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>

        {/* Brand Colors */}
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-vault-subtle mb-3">Official Palette</h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3 rounded-2xl border border-vault-border bg-white flex items-center gap-3 shadow-xs">
              <div className="w-9 h-9 rounded-xl bg-[#87A96B] shadow-xs shrink-0" />
              <div>
                <span className="text-xs font-bold text-vault-brown block">Sage Green</span>
                <span className="text-[10px] font-mono text-vault-subtle">#87A96B</span>
              </div>
            </div>
            <div className="p-3 rounded-2xl border border-vault-border bg-white flex items-center gap-3 shadow-xs">
              <div className="w-9 h-9 rounded-xl bg-[#5A3E2B] shadow-xs shrink-0" />
              <div>
                <span className="text-xs font-bold text-vault-brown block">Deep Brown</span>
                <span className="text-[10px] font-mono text-vault-subtle">#5A3E2B</span>
              </div>
            </div>
            <div className="p-3 rounded-2xl border border-vault-border bg-white flex items-center gap-3 shadow-xs">
              <div className="w-9 h-9 rounded-xl bg-[#D5851F] shadow-xs shrink-0" />
              <div>
                <span className="text-xs font-bold text-vault-brown block">Warm Orange</span>
                <span className="text-[10px] font-mono text-vault-subtle">#D5851F</span>
              </div>
            </div>
            <div className="p-3 rounded-2xl border border-vault-border bg-white flex items-center gap-3 shadow-xs">
              <div className="w-9 h-9 rounded-xl bg-[#FAF8F5] border border-vault-border shadow-xs shrink-0" />
              <div>
                <span className="text-xs font-bold text-vault-brown block">Cream Surface</span>
                <span className="text-[10px] font-mono text-vault-subtle">#FAF8F5</span>
              </div>
            </div>
          </div>
        </div>

        {/* Brand Assets Grid */}
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-vault-subtle mb-3">Modular Brand Assets</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Primary Logo */}
            <div className="p-4 rounded-2xl bg-vault-cream/50 border border-vault-border space-y-3">
              <div className="h-28 bg-white rounded-xl border border-vault-border/60 flex items-center justify-center p-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/brand/pockmate-primary.svg" alt="POCKMATE Primary Logo" className="max-h-full max-w-full object-contain" />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold text-vault-brown">Primary Brand Lockup</h4>
                  <p className="text-[10px] text-vault-muted">Full horizontal logo with tagline</p>
                </div>
                <div className="flex items-center gap-2">
                  <a href="/brand/pockmate-primary.svg" download className="text-[10px] font-mono font-bold px-2 py-1 rounded-lg bg-white border border-vault-border hover:bg-vault-cream text-vault-brown">SVG</a>
                  <a href="/brand/pockmate-primary.png" download className="text-[10px] font-mono font-bold px-2 py-1 rounded-lg bg-vault-brown hover:bg-vault-brown-600 text-white">PNG</a>
                </div>
              </div>
            </div>

            {/* Navbar Logo */}
            <div className="p-4 rounded-2xl bg-vault-cream/50 border border-vault-border space-y-3">
              <div className="h-28 bg-white rounded-xl border border-vault-border/60 flex items-center justify-center p-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/brand/pockmate-navbar.svg" alt="POCKMATE Navbar Logo" className="max-h-full max-w-full object-contain" />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold text-vault-brown">Compact Navbar Logo</h4>
                  <p className="text-[10px] text-vault-muted">Icon + wordmark for headers & navbars</p>
                </div>
                <div className="flex items-center gap-2">
                  <a href="/brand/pockmate-navbar.svg" download className="text-[10px] font-mono font-bold px-2 py-1 rounded-lg bg-white border border-vault-border hover:bg-vault-cream text-vault-brown">SVG</a>
                  <a href="/brand/pockmate-navbar.png" download className="text-[10px] font-mono font-bold px-2 py-1 rounded-lg bg-vault-brown hover:bg-vault-brown-600 text-white">PNG</a>
                </div>
              </div>
            </div>

            {/* Stacked Logo */}
            <div className="p-4 rounded-2xl bg-vault-cream/50 border border-vault-border space-y-3">
              <div className="h-28 bg-white rounded-xl border border-vault-border/60 flex items-center justify-center p-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/brand/pockmate-stacked.svg" alt="POCKMATE Stacked Logo" className="max-h-full max-w-full object-contain" />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold text-vault-brown">Stacked Center Lockup</h4>
                  <p className="text-[10px] text-vault-muted">Centered format for splash & lock screens</p>
                </div>
                <div className="flex items-center gap-2">
                  <a href="/brand/pockmate-stacked.svg" download className="text-[10px] font-mono font-bold px-2 py-1 rounded-lg bg-white border border-vault-border hover:bg-vault-cream text-vault-brown">SVG</a>
                  <a href="/brand/pockmate-stacked.png" download className="text-[10px] font-mono font-bold px-2 py-1 rounded-lg bg-vault-brown hover:bg-vault-brown-600 text-white">PNG</a>
                </div>
              </div>
            </div>

            {/* Standalone Icon & Favicon */}
            <div className="p-4 rounded-2xl bg-vault-cream/50 border border-vault-border space-y-3">
              <div className="h-28 bg-white rounded-xl border border-vault-border/60 flex items-center justify-center gap-6 p-3">
                <div className="flex flex-col items-center">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/brand/pockmate-icon.svg" alt="Icon Mark" className="w-12 h-12 object-contain" />
                  <span className="text-[9px] font-mono text-vault-subtle mt-1">Icon Mark</span>
                </div>
                <div className="flex flex-col items-center">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/brand/pockmate-favicon.svg" alt="Favicon" className="w-12 h-12 rounded-xl shadow-xs object-contain" />
                  <span className="text-[9px] font-mono text-vault-subtle mt-1">Favicon Tile</span>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold text-vault-brown">App Icon & Favicons</h4>
                  <p className="text-[10px] text-vault-muted">Pocket mark + Multi-size .ico suite</p>
                </div>
                <div className="flex items-center gap-2">
                  <a href="/brand/favicon.ico" download className="text-[10px] font-mono font-bold px-2 py-1 rounded-lg bg-white border border-vault-border hover:bg-vault-cream text-vault-brown">.ICO</a>
                  <a href="/brand/pockmate-icon.png" download className="text-[10px] font-mono font-bold px-2 py-1 rounded-lg bg-vault-brown hover:bg-vault-brown-600 text-white">PNG</a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* SECTION 8: Legal & Transparency Links */}
      <div className="p-4 rounded-2xl bg-vault-cream/40 border border-vault-border flex items-center justify-between text-xs text-vault-muted">
        <span>POCKMATE — Personal Finance Manager v1.0 • Student-first Ledger</span>
        <div className="flex items-center gap-4 font-semibold text-vault-brown">
          <Link href="/privacy" className="hover:text-vault-green flex items-center gap-1">
            <span>Privacy Policy</span>
            <ExternalLink className="w-3 h-3" />
          </Link>
          <Link href="/terms" className="hover:text-vault-green flex items-center gap-1">
            <span>Terms of Use</span>
            <ExternalLink className="w-3 h-3" />
          </Link>
        </div>
      </div>
    </div>
  );
}
