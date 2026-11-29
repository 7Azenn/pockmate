'use client';

import React, { useState, useEffect } from 'react';
import {
  Search,
  Filter,
  Plus,
  ArrowDownLeft,
  ArrowUpRight,
  ArrowLeftRight,
  ArrowRight,
  HandCoins,
  CheckCircle2,
  Download,
  Trash2,
  Edit,
  Eye,
  FileSpreadsheet,
  X,
  AlertCircle,
} from 'lucide-react';
import * as XLSX from 'xlsx';
import { Transaction, Account, Category } from '@/lib/types';
import { formatCurrency, formatDateTime } from '@/lib/utils';
import { QuickActionsModal } from '@/components/layout/QuickActionsModal';

export default function TransactionsPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters & Search
  const [search, setSearch] = useState('');
  const [type, setType] = useState('');
  const [accountId, setAccountId] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [sortBy, setSortBy] = useState('date_desc');

  // Modals
  const [quickModalOpen, setQuickModalOpen] = useState(false);
  const [detailModalTx, setDetailModalTx] = useState<Transaction | null>(null);
  const [editModalTx, setEditModalTx] = useState<Transaction | null>(null);

  // Edit form state
  const [editTitle, setEditTitle] = useState('');
  const [editAmount, setEditAmount] = useState('');
  const [editDate, setEditDate] = useState('');
  const [editNotes, setEditNotes] = useState('');
  const [editLoading, setEditLoading] = useState(false);

  useEffect(() => {
    document.title = 'Transactions & Ledger | POCKMATE';
    loadTransactions();
    loadMeta();
    window.addEventListener('vault-data-updated', loadTransactions);
    return () => window.removeEventListener('vault-data-updated', loadTransactions);
  }, [search, type, accountId, categoryId, startDate, endDate, sortBy]);

  const loadMeta = async () => {
    try {
      const [accRes, sumRes] = await Promise.all([
        fetch('/api/accounts'),
        fetch('/api/summary'),
      ]);
      const accJson = await accRes.json();
      const sumJson = await sumRes.json();
      if (accJson.success) setAccounts(accJson.data.map((d: any) => d.account));
      if (sumJson.success && sumJson.data.categories) setCategories(sumJson.data.categories);
    } catch (e) {
      // ignore
    }
  };

  const loadTransactions = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (search) params.set('search', search);
      if (type) params.set('type', type);
      if (accountId) params.set('accountId', accountId);
      if (categoryId) params.set('categoryId', categoryId);
      if (startDate) params.set('startDate', startDate);
      if (endDate) params.set('endDate', endDate);
      if (sortBy) params.set('sortBy', sortBy);

      const res = await fetch(`/api/transactions?${params.toString()}`);
      const json = await res.json();
      if (json.success && json.data) {
        setTransactions(json.data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (tx: Transaction) => {
    if (!confirm(`Are you sure you want to delete transaction "${tx.title}" of ₹${tx.amount}?`)) return;
    try {
      const res = await fetch(`/api/transactions?id=${tx.id}`, { method: 'DELETE' });
      const json = await res.json();
      if (json.success) {
        loadTransactions();
        window.dispatchEvent(new Event('vault-data-updated'));
      } else {
        alert(json.error);
      }
    } catch (e) {
      alert('Failed to delete transaction');
    }
  };

  const openEditModal = (tx: Transaction) => {
    setEditModalTx(tx);
    setEditTitle(tx.title);
    setEditAmount(String(tx.amount));
    setEditDate(tx.date);
    setEditNotes(tx.notes || '');
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editModalTx) return;
    setEditLoading(true);
    try {
      const res = await fetch('/api/transactions', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: editModalTx.id,
          title: editTitle.trim(),
          amount: Number(editAmount),
          date: editDate,
          notes: editNotes,
        }),
      });
      const json = await res.json();
      if (json.success) {
        setEditModalTx(null);
        loadTransactions();
        window.dispatchEvent(new Event('vault-data-updated'));
      } else {
        alert(json.error);
      }
    } catch (e: any) {
      alert(e.message || 'Failed to update transaction');
    } finally {
      setEditLoading(false);
    }
  };

  const handleExportCSV = () => {
    window.open('/api/export?format=csv', '_blank');
  };

  const handleExportExcel = () => {
    const rows = transactions.map(t => {
      const fromAcc = accounts.find(a => a.id === t.fromAccountId)?.name || '';
      const toAcc = accounts.find(a => a.id === t.toAccountId)?.name || '';
      return {
        'Transaction ID': t.id,
        Date: t.date,
        Time: t.time,
        Title: t.title,
        Type: t.type.toUpperCase(),
        Amount: t.amount,
        'From Account': fromAcc,
        'To Account': toAcc,
        Category: t.categoryName,
        'Payment Method': t.paymentMethod,
        Reference: t.referenceId || '',
        Notes: t.notes || '',
        Status: t.status,
      };
    });

    const worksheet = XLSX.utils.json_to_sheet(rows);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Transactions');
    XLSX.writeFile(workbook, `VAULT-Transactions-${new Date().toISOString().slice(0, 10)}.xlsx`);
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-vault-brown">Transaction Ledger</h1>
          <p className="text-xs text-vault-muted mt-1">
            Complete multi-account ledger with search, multi-faceted filters, and instant exports
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleExportExcel}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-vault-border text-xs font-semibold text-vault-brown hover:bg-vault-cream shadow-soft transition-all"
            title="Export Excel Worksheet"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-vault-green" />
            <span className="hidden sm:inline">Excel</span>
          </button>

          <button
            onClick={handleExportCSV}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-vault-border text-xs font-semibold text-vault-brown hover:bg-vault-cream shadow-soft transition-all"
            title="Download CSV"
          >
            <Download className="w-3.5 h-3.5 text-vault-brown" />
            <span className="hidden sm:inline">CSV</span>
          </button>

          <button
            onClick={() => setQuickModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-vault-green hover:bg-vault-green-600 text-white text-xs font-semibold shadow-soft transition-all active:scale-95"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>Record Transaction</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white rounded-3xl p-5 border border-vault-border shadow-soft space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-vault-subtle" />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search description, tags, ref..."
              className="w-full text-xs bg-vault-cream/60 focus:bg-white text-vault-text pl-10 pr-3 py-2.5 rounded-xl border border-vault-border focus:border-vault-brown focus:outline-none"
            />
          </div>

          {/* Type filter */}
          <select
            value={type}
            onChange={e => setType(e.target.value)}
            className="text-xs bg-vault-cream/60 focus:bg-white text-vault-text px-3 py-2.5 rounded-xl border border-vault-border focus:border-vault-brown focus:outline-none"
          >
            <option value="">All Transaction Types</option>
            <option value="income">Income Only</option>
            <option value="expense">Expenses Only</option>
            <option value="transfer">Internal Transfers</option>
            <option value="advance">Repayable Advances</option>
            <option value="repayment">Repayments</option>
          </select>

          {/* Account Filter */}
          <select
            value={accountId}
            onChange={e => setAccountId(e.target.value)}
            className="text-xs bg-vault-cream/60 focus:bg-white text-vault-text px-3 py-2.5 rounded-xl border border-vault-border focus:border-vault-brown focus:outline-none"
          >
            <option value="">All Bank Accounts</option>
            {accounts.map(a => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </select>

          {/* Sort By */}
          <select
            value={sortBy}
            onChange={e => setSortBy(e.target.value)}
            className="text-xs bg-vault-cream/60 focus:bg-white text-vault-text px-3 py-2.5 rounded-xl border border-vault-border focus:border-vault-brown focus:outline-none"
          >
            <option value="date_desc">Newest First</option>
            <option value="date_asc">Oldest First</option>
            <option value="amount_desc">Highest Amount</option>
            <option value="amount_asc">Lowest Amount</option>
          </select>
        </div>

        {/* Date Filter Row */}
        <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-vault-border/60 text-xs">
          <span className="font-semibold text-vault-muted text-[11px] uppercase tracking-wider">Date Range:</span>
          <div className="flex items-center gap-2">
            <input
              type="date"
              value={startDate}
              onChange={e => setStartDate(e.target.value)}
              className="text-xs px-2.5 py-1.5 rounded-xl border border-vault-border bg-vault-cream/40 focus:outline-none"
            />
            <span className="text-vault-subtle">to</span>
            <input
              type="date"
              value={endDate}
              onChange={e => setEndDate(e.target.value)}
              className="text-xs px-2.5 py-1.5 rounded-xl border border-vault-border bg-vault-cream/40 focus:outline-none"
            />
          </div>

          {(search || type || accountId || categoryId || startDate || endDate) && (
            <button
              onClick={() => {
                setSearch('');
                setType('');
                setAccountId('');
                setCategoryId('');
                setStartDate('');
                setEndDate('');
              }}
              className="text-xs text-vault-orange hover:underline font-semibold ml-auto"
            >
              Reset Filters
            </button>
          )}
        </div>
      </div>

      {/* Main Transactions Table */}
      <div className="bg-white rounded-3xl border border-vault-border shadow-soft overflow-hidden">
        {loading ? (
          <div className="py-20 text-center">
            <div className="w-8 h-8 border-4 border-vault-brown border-t-vault-green rounded-full animate-spin mx-auto mb-2" />
            <p className="text-xs text-vault-subtle">Querying ledger records...</p>
          </div>
        ) : transactions.length === 0 ? (
          <div className="py-20 text-center text-xs text-vault-subtle">
            No transactions found matching your criteria.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-vault-creamLight border-b border-vault-border text-vault-subtle uppercase text-[10px] tracking-wider select-none">
                <tr>
                  <th className="py-3 px-4">Date & Time</th>
                  <th className="py-3 px-4">Description</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Accounts Involved</th>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4 text-right">Amount</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-vault-border/50">
                {transactions.map(tx => {
                  const isIncome = tx.type === 'income';
                  const isExpense = tx.type === 'expense';
                  const isTransfer = tx.type === 'transfer';
                  const isAdvance = tx.type === 'advance';
                  const isRepayment = tx.type === 'repayment';

                  const fromAcc = accounts.find(a => a.id === tx.fromAccountId);
                  const toAcc = accounts.find(a => a.id === tx.toAccountId);
                  const curr = (fromAcc || toAcc)?.currency || 'INR';

                  return (
                    <tr key={tx.id} className="hover:bg-vault-cream/30 transition-colors group">
                      <td className="py-3.5 px-4 whitespace-nowrap font-mono text-vault-muted">
                        {formatDateTime(tx.date, tx.time)}
                      </td>

                      <td className="py-3.5 px-4 font-semibold text-vault-brown">
                        <div className="flex items-center gap-2">
                          <span>{tx.title}</span>
                          {tx.referenceId && (
                            <span className="text-[10px] font-mono text-vault-subtle px-1.5 py-0.5 rounded bg-vault-cream border border-vault-border/60">
                              {tx.referenceId}
                            </span>
                          )}
                        </div>
                        {tx.notes && (
                          <p className="text-[11px] text-vault-subtle font-normal truncate max-w-xs mt-0.5">
                            {tx.notes}
                          </p>
                        )}
                      </td>

                      <td className="py-3.5 px-4">
                        <span className="px-2.5 py-1 rounded-lg bg-vault-cream text-vault-brown border border-vault-border/60 text-[11px] font-medium">
                          {tx.categoryName}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 text-vault-muted text-xs">
                        {isIncome && toAcc && (
                          <span className="text-vault-green font-medium">To {toAcc.name}</span>
                        )}
                        {isExpense && fromAcc && (
                          <span className="text-vault-orange font-medium">From {fromAcc.name}</span>
                        )}
                        {(isTransfer || isAdvance || isRepayment) && fromAcc && toAcc && (
                          <span className="flex items-center gap-1 font-medium text-vault-brown">
                            <span>{fromAcc.nickname || fromAcc.name}</span>
                            <ArrowRight className="w-3 h-3 text-vault-subtle" />
                            <span>{toAcc.nickname || toAcc.name}</span>
                          </span>
                        )}
                      </td>

                      <td className="py-3.5 px-4">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                          isIncome
                            ? 'bg-vault-green/20 text-vault-green-700'
                            : isExpense
                            ? 'bg-vault-orange/15 text-vault-orange'
                            : isAdvance
                            ? 'bg-amber-100 text-amber-800'
                            : isRepayment
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-vault-cream text-vault-brown'
                        }`}>
                          {tx.type}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 text-right font-mono font-bold whitespace-nowrap">
                        <span className={
                          isIncome
                            ? 'text-vault-green'
                            : isExpense
                            ? 'text-vault-orange'
                            : 'text-vault-brown'
                        }>
                          {isIncome ? '+' : isExpense ? '-' : ''}
                          {formatCurrency(tx.amount, curr)}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1 opacity-80 group-hover:opacity-100 transition-opacity">
                          <button
                            onClick={() => setDetailModalTx(tx)}
                            title="View Transaction Details"
                            className="p-1.5 rounded-lg text-vault-subtle hover:text-vault-brown hover:bg-vault-cream transition-colors"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => openEditModal(tx)}
                            title="Edit Transaction"
                            className="p-1.5 rounded-lg text-vault-subtle hover:text-vault-brown hover:bg-vault-cream transition-colors"
                          >
                            <Edit className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDelete(tx)}
                            title="Delete Transaction"
                            className="p-1.5 rounded-lg text-vault-subtle hover:text-red-600 hover:bg-red-50 transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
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

      {/* Edit Transaction Modal */}
      {editModalTx && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-vault-brown/50 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl p-6 border border-vault-border shadow-dropdown w-full max-w-md">
            <div className="flex items-center justify-between pb-4 border-b border-vault-border">
              <h3 className="font-bold text-base text-vault-brown">Edit Transaction</h3>
              <button onClick={() => setEditModalTx(null)} className="p-1 text-vault-subtle hover:text-vault-brown">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-4 pt-4">
              <div>
                <label className="block text-xs font-semibold text-vault-brown mb-1">Title</label>
                <input
                  type="text"
                  required
                  value={editTitle}
                  onChange={e => setEditTitle(e.target.value)}
                  className="w-full text-sm px-3.5 py-2 rounded-xl border border-vault-border focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-vault-brown mb-1">Amount</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={editAmount}
                    onChange={e => setEditAmount(e.target.value)}
                    className="w-full text-sm px-3.5 py-2 rounded-xl border border-vault-border focus:outline-none font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-vault-brown mb-1">Date</label>
                  <input
                    type="date"
                    required
                    value={editDate}
                    onChange={e => setEditDate(e.target.value)}
                    className="w-full text-sm px-3.5 py-2 rounded-xl border border-vault-border focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-vault-brown mb-1">Notes</label>
                <textarea
                  rows={2}
                  value={editNotes}
                  onChange={e => setEditNotes(e.target.value)}
                  className="w-full text-sm px-3.5 py-2 rounded-xl border border-vault-border focus:outline-none resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-vault-border">
                <button
                  type="button"
                  onClick={() => setEditModalTx(null)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-vault-muted"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={editLoading}
                  className="px-5 py-2 rounded-xl bg-vault-brown text-white text-xs font-semibold hover:bg-vault-brown-600"
                >
                  {editLoading ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Transaction Details Modal */}
      {detailModalTx && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-vault-brown/50 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl p-6 border border-vault-border shadow-dropdown w-full max-w-md space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-vault-border">
              <span className="text-xs font-bold uppercase tracking-wider text-vault-subtle">Ledger Record Details</span>
              <button onClick={() => setDetailModalTx(null)} className="p-1 text-vault-subtle hover:text-vault-brown">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <span className="text-vault-subtle block">Title</span>
                <span className="font-bold text-base text-vault-brown">{detailModalTx.title}</span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <span className="text-vault-subtle block">Amount</span>
                  <span className="font-bold font-mono text-lg text-vault-brown">
                    {formatCurrency(detailModalTx.amount, 'INR')}
                  </span>
                </div>
                <div>
                  <span className="text-vault-subtle block">Transaction Type</span>
                  <span className="font-semibold uppercase">{detailModalTx.type}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <span className="text-vault-subtle block">Date & Time</span>
                  <span className="font-medium font-mono">{formatDateTime(detailModalTx.date, detailModalTx.time)}</span>
                </div>
                <div>
                  <span className="text-vault-subtle block">Payment Method</span>
                  <span className="font-medium">{detailModalTx.paymentMethod}</span>
                </div>
              </div>

              {detailModalTx.referenceId && (
                <div>
                  <span className="text-vault-subtle block">Reference / UTR</span>
                  <span className="font-mono">{detailModalTx.referenceId}</span>
                </div>
              )}

              {detailModalTx.notes && (
                <div className="p-3 rounded-xl bg-vault-cream/50 border border-vault-border">
                  <span className="text-vault-subtle block mb-1">Notes:</span>
                  <p className="italic text-vault-brown">{detailModalTx.notes}</p>
                </div>
              )}
            </div>

            <button
              onClick={() => setDetailModalTx(null)}
              className="w-full py-2.5 rounded-xl bg-vault-brown text-white text-xs font-semibold hover:bg-vault-brown-600 transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      )}

      <QuickActionsModal
        isOpen={quickModalOpen}
        onClose={() => setQuickModalOpen(false)}
        defaultTab="expense"
        onSuccess={loadTransactions}
      />
    </div>
  );
}
