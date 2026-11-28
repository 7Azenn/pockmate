'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Landmark,
  Building2,
  Building,
  Smartphone,
  Radio,
  Globe,
  ArrowUpRight,
  ArrowDownLeft,
  HandCoins,
  ChevronRight,
  TrendingUp,
  TrendingDown,
  Rows3,
  LayoutGrid,
  Phone,
} from 'lucide-react';
import { AccountLedgerSummary } from '@/lib/types';
import { formatCurrency } from '@/lib/utils';

interface BankAccountCardsProps {
  accounts: AccountLedgerSummary[];
}

const ICON_MAP: Record<string, any> = {
  Landmark,
  Building2,
  Building,
  Smartphone,
  Radio,
  Globe,
};

export function BankAccountCards({ accounts }: BankAccountCardsProps) {
  const [viewMode, setViewMode] = useState<'rows' | 'grid'>('rows');

  // Group accounts by registered phone number into separate rows
  const groupedByPhone = accounts.reduce((acc, item) => {
    const key = item.account.phoneNumber || item.account.accountNumber || 'Other';
    if (!acc[key]) acc[key] = [];
    acc[key].push(item);
    return acc;
  }, {} as Record<string, AccountLedgerSummary[]>);

  // Preferred phone number row ordering: (******0602), (******7727), (******0121)
  const preferredKeys = ['******0602', '******7727', '******0121'];
  const allKeys = Object.keys(groupedByPhone);
  const sortedKeys = [
    ...preferredKeys.filter(k => allKeys.includes(k)),
    ...allKeys.filter(k => !preferredKeys.includes(k)),
  ];

  const renderCard = (item: AccountLedgerSummary) => {
    const acc = item.account;
    const Icon = ICON_MAP[acc.icon] || Landmark;
    const isForeign = acc.currency !== 'INR';
    const phoneNo = acc.phoneNumber || acc.accountNumber;

    return (
      <Link
        key={acc.id}
        href={`/accounts/${acc.id}`}
        className="group block bg-white rounded-3xl p-5 border border-vault-border shadow-soft hover:shadow-card hover:-translate-y-0.5 transition-all duration-200"
      >
        {/* Account Card Header */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <div
              className="w-11 h-11 rounded-2xl flex items-center justify-center text-white shadow-sm transition-transform group-hover:scale-105 shrink-0"
              style={{ backgroundColor: acc.color || '#5A3E2B' }}
            >
              <Icon className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-vault-brown group-hover:text-vault-green transition-colors">
                {acc.name}
              </h3>
              <div className="flex items-center gap-1.5 mt-0.5">
                {phoneNo && (
                  <span className="text-[10px] font-mono font-bold px-1.5 py-0.2 rounded bg-vault-cream border border-vault-border text-vault-brown flex items-center gap-1">
                    <Smartphone className="w-3 h-3 text-vault-green shrink-0" />
                    <span>{phoneNo}</span>
                  </span>
                )}
                <p className="text-xs text-vault-muted font-medium truncate max-w-[120px]">
                  {acc.nickname || acc.bankName}
                </p>
              </div>
            </div>
          </div>

          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-vault-cream border border-vault-border text-vault-brown font-mono uppercase">
            {acc.currency}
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
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className="p-2.5 rounded-xl bg-vault-cream/50">
            <div className="flex items-center gap-1 text-vault-muted mb-0.5">
              <TrendingUp className="w-3.5 h-3.5 text-vault-green shrink-0" />
              <span className="text-[10px] font-medium truncate">Received</span>
            </div>
            <span className="font-bold font-mono text-vault-brown text-xs block">
              {formatCurrency(item.totalReceived, acc.currency)}
            </span>
          </div>

          <div className="p-2.5 rounded-xl bg-vault-cream/50">
            <div className="flex items-center gap-1 text-vault-muted mb-0.5">
              <TrendingDown className="w-3.5 h-3.5 text-vault-orange shrink-0" />
              <span className="text-[10px] font-medium truncate">Spent</span>
            </div>
            <span className="font-bold font-mono text-vault-brown text-xs block">
              {formatCurrency(item.totalSpent, acc.currency)}
            </span>
          </div>

          <div className="p-2.5 rounded-xl bg-vault-cream/50">
            <div className="flex items-center gap-1 text-vault-muted mb-0.5">
              <ArrowDownLeft className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span className="text-[10px] font-medium truncate">Transfer In</span>
            </div>
            <span className="font-bold font-mono text-vault-brown text-xs block">
              {formatCurrency(item.totalTransferredIn, acc.currency)}
            </span>
          </div>

          <div className="p-2.5 rounded-xl bg-vault-cream/50">
            <div className="flex items-center gap-1 text-vault-muted mb-0.5">
              <ArrowUpRight className="w-3.5 h-3.5 text-vault-brown shrink-0" />
              <span className="text-[10px] font-medium truncate">Transfer Out</span>
            </div>
            <span className="font-bold font-mono text-vault-brown text-xs block">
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
    );
  };

  return (
    <div className="space-y-6">
      {/* Header with View Toggle */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-vault-brown flex items-center gap-2">
            <span>Connected Bank Accounts</span>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-vault-green/20 text-vault-green-700">
              Grouped by Phone Number
            </span>
          </h2>
          <p className="text-xs text-vault-muted mt-0.5">
            Separated into dedicated rows by registered mobile phone number: (******0602), (******7727), (******0121)
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center bg-vault-cream p-1 rounded-xl border border-vault-border text-xs">
            <button
              onClick={() => setViewMode('rows')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold transition-all ${
                viewMode === 'rows'
                  ? 'bg-vault-brown text-white shadow-xs'
                  : 'text-vault-muted hover:text-vault-brown'
              }`}
            >
              <Rows3 className="w-3.5 h-3.5" />
              <span>Rows by Phone</span>
            </button>
            <button
              onClick={() => setViewMode('grid')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold transition-all ${
                viewMode === 'grid'
                  ? 'bg-vault-brown text-white shadow-xs'
                  : 'text-vault-muted hover:text-vault-brown'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>Flat Grid</span>
            </button>
          </div>

          <Link
            href="/accounts"
            className="text-xs font-semibold text-vault-brown hover:text-vault-green flex items-center gap-1 transition-colors"
          >
            <span>Manage</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* VIEW 1: Dedicated Horizontal Rows by Phone Number */}
      {viewMode === 'rows' ? (
        <div className="space-y-6">
          {sortedKeys.map((phoneNum, idx) => {
            const items = groupedByPhone[phoneNum] || [];
            const rowTotal = items.reduce((sum, it) => sum + it.currentBalance, 0);

            return (
              <div
                key={phoneNum}
                className="bg-vault-cream/30 rounded-3xl p-5 border border-vault-border space-y-4"
              >
                {/* Horizontal Row Header Banner */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-white border border-vault-border shadow-xs">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-vault-cream flex items-center justify-center text-vault-brown border border-vault-border shrink-0">
                      <Smartphone className="w-5 h-5 text-vault-green" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold uppercase tracking-wider text-vault-subtle">
                          Row {idx + 1} • Registered Phone
                        </span>
                        <span className="font-mono font-black text-sm px-2 py-0.5 rounded-lg bg-vault-cream border border-vault-border text-vault-brown">
                          {phoneNum}
                        </span>
                      </div>
                      <p className="text-xs text-vault-muted font-medium mt-0.5">
                        Linked Accounts: {items.map(it => it.account.name).join(', ')} ({items.length} {items.length === 1 ? 'bank' : 'banks'})
                      </p>
                    </div>
                  </div>

                  <div className="flex sm:flex-col items-center sm:items-end justify-between border-t sm:border-t-0 pt-2 sm:pt-0 border-vault-border/50">
                    <span className="text-[10px] uppercase font-bold text-vault-subtle tracking-wider">Row Funds Total</span>
                    <span className="text-lg font-black font-mono text-vault-green">
                      {formatCurrency(rowTotal, 'INR')}
                    </span>
                  </div>
                </div>

                {/* Bank Cards Grid Inside This Specific Row */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {items.map(it => renderCard(it))}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* VIEW 2: Flat Grid */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {accounts.map(item => renderCard(item))}
        </div>
      )}
    </div>
  );
}
