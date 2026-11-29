'use client';

import React, { useState, useEffect, useRef } from 'react';
import {
  FileSpreadsheet,
  Download,
  Upload,
  FileText,
  Printer,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Database,
  ArrowRight,
  Eye,
} from 'lucide-react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import { formatCurrency, formatDateTime } from '@/lib/utils';
import { Account, Transaction } from '@/lib/types';

export default function ReportsPage() {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().slice(0, 7));
  const [selectedAccountId, setSelectedAccountId] = useState('all');
  const [statementData, setStatementData] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  // CSV Import State
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [importStep, setImportStep] = useState<'upload' | 'mapping' | 'preview' | 'done'>('upload');
  const [rawCsvHeaders, setRawCsvHeaders] = useState<string[]>([]);
  const [rawCsvRows, setRawCsvRows] = useState<any[]>([]);
  const [columnMapping, setColumnMapping] = useState({
    title: '',
    amount: '',
    date: '',
    type: '',
    account: '',
    category: '',
  });
  const [previewRows, setPreviewRows] = useState<any[]>([]);
  const [duplicateCount, setDuplicateCount] = useState(0);
  const [importing, setImporting] = useState(false);

  // Backup & Restore
  const restoreInputRef = useRef<HTMLInputElement>(null);
  const [restoreStatus, setRestoreStatus] = useState('');

  useEffect(() => {
    document.title = 'Financial Reports & Exports | POCKMATE';
    loadAccounts();
    loadStatement();
  }, [selectedMonth, selectedAccountId]);

  const loadAccounts = async () => {
    try {
      const res = await fetch('/api/accounts');
      const json = await res.json();
      if (json.success) setAccounts(json.data.map((d: any) => d.account));
    } catch (e) {
      // ignore
    }
  };

  const loadStatement = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      params.set('startDate', `${selectedMonth}-01`);
      params.set('endDate', `${selectedMonth}-31`);
      if (selectedAccountId !== 'all') params.set('accountId', selectedAccountId);

      const res = await fetch(`/api/transactions?${params.toString()}`);
      const json = await res.json();
      if (json.success) {
        setStatementData(json.data || []);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const generatePDF = () => {
    const doc = new jsPDF();

    // Brand Header
    doc.setFillColor(90, 62, 43); // Pockmate Deep Brown
    doc.rect(0, 0, 210, 30, 'F');

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.text('POCKMATE — Student Financial Statement', 14, 15);

    doc.setFontSize(9);
    doc.setFont('helvetica', 'italic');
    doc.setTextColor(213, 133, 31); // Warm accent
    doc.text('Your pocket money, in control.', 14, 21);

    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(250, 248, 245);
    doc.text(`Period: ${selectedMonth}`, 14, 27);

    const accountLabel = selectedAccountId === 'all'
      ? 'Consolidated (All Accounts)'
      : accounts.find(a => a.id === selectedAccountId)?.name || 'Account';
    doc.text(`Account: ${accountLabel}`, 130, 27);

    // Summary Calculations
    const txs: Transaction[] = statementData || [];
    const totalIncome = txs.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
    const totalExpense = txs.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
    const netSavings = totalIncome - totalExpense;

    doc.setTextColor(43, 35, 29);
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.text('Period Ledger Summary', 14, 40);

    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.text(`Total Income: INR ${totalIncome.toLocaleString('en-IN')}`, 14, 48);
    doc.text(`Total Expenses: INR ${totalExpense.toLocaleString('en-IN')}`, 75, 48);
    doc.text(`Net Savings: INR ${netSavings.toLocaleString('en-IN')}`, 140, 48);

    // Transactions Table
    const tableRows = txs.map(t => [
      t.date,
      t.title,
      t.categoryName,
      t.type.toUpperCase(),
      t.amount.toLocaleString('en-IN', { style: 'currency', currency: 'INR' }),
      t.paymentMethod,
    ]);

    autoTable(doc, {
      startY: 55,
      head: [['Date', 'Description', 'Category', 'Type', 'Amount', 'Method']],
      body: tableRows,
      theme: 'striped',
      headStyles: { fillColor: [90, 62, 43], textColor: 255, fontSize: 8 },
      bodyStyles: { fontSize: 8 },
      footStyles: { fillColor: [245, 241, 233] },
    });

    doc.save(`POCKMATE-Statement-${selectedMonth}.pdf`);
  };

  // CSV File Handler
  const handleCsvFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = evt => {
      const bstr = evt.target?.result;
      const wb = XLSX.read(bstr, { type: 'binary' });
      const wsname = wb.SheetNames[0];
      const ws = wb.Sheets[wsname];
      const json: any[] = XLSX.utils.sheet_to_json(ws);

      if (json.length > 0) {
        const headers = Object.keys(json[0]);
        setRawCsvHeaders(headers);
        setRawCsvRows(json);

        // Auto-detect mappings
        const findMatch = (terms: string[]) =>
          headers.find(h => terms.some(t => h.toLowerCase().includes(t))) || '';

        setColumnMapping({
          title: findMatch(['desc', 'narration', 'title', 'particular', 'remark']),
          amount: findMatch(['amount', 'debit', 'credit', 'sum', 'amt']),
          date: findMatch(['date', 'txn date', 'value date']),
          type: findMatch(['type', 'cr/dr', 'd/c']),
          account: findMatch(['account', 'bank']),
          category: findMatch(['category', 'head']),
        });

        setImportStep('mapping');
      }
    };
    reader.readAsBinaryString(file);
  };

  const handlePreviewImport = async () => {
    try {
      setImporting(true);
      const res = await fetch('/api/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'preview',
          rawRows: rawCsvRows,
          mapping: columnMapping,
        }),
      });

      const json = await res.json();
      if (json.success) {
        setPreviewRows(json.preview);
        setDuplicateCount(json.duplicateCount);
        setImportStep('preview');
      } else {
        alert(json.error);
      }
    } catch (e: any) {
      alert(e.message || 'Preview generation failed');
    } finally {
      setImporting(false);
    }
  };

  const handleCommitImport = async () => {
    try {
      setImporting(true);
      const res = await fetch('/api/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'commit',
          rowsToImport: previewRows,
        }),
      });

      const json = await res.json();
      if (json.success) {
        alert(`Successfully imported ${json.importedCount} transactions!`);
        setImportStep('upload');
        loadStatement();
        window.dispatchEvent(new Event('vault-data-updated'));
      } else {
        alert(json.error);
      }
    } catch (e: any) {
      alert(e.message || 'Import failed');
    } finally {
      setImporting(false);
    }
  };

  // Restore JSON
  const handleRestoreBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async evt => {
      try {
        const raw = evt.target?.result as string;
        const parsed = JSON.parse(raw);

        const res = await fetch('/api/export', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ restoreData: parsed }),
        });

        const json = await res.json();
        if (json.success) {
          alert('Database successfully restored from backup file!');
          window.location.reload();
        } else {
          alert(json.error);
        }
      } catch (err) {
        alert('Invalid JSON backup file');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-vault-brown">Reports & Financial Statements</h1>
        <p className="text-xs text-vault-muted mt-1">
          Generate formal PDF audit statements, import CSV banking feeds, and manage full database backups
        </p>
      </div>

      {/* Statement Generator Card */}
      <div className="bg-white rounded-3xl p-6 lg:p-8 border border-vault-border shadow-soft space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-vault-border pb-4">
          <div>
            <h2 className="text-base font-bold text-vault-brown">Statement Exporter</h2>
            <p className="text-xs text-vault-muted">Filter by period and account to download styled PDF and Excel reports</p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={generatePDF}
              disabled={!statementData || statementData.length === 0}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-vault-brown hover:bg-vault-brown-600 text-white text-xs font-semibold shadow-soft transition-all disabled:opacity-50"
            >
              <Printer className="w-4 h-4 text-vault-green" />
              <span>Download PDF Statement</span>
            </button>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-vault-brown mb-1.5">Statement Month</label>
            <input
              type="month"
              value={selectedMonth}
              onChange={e => setSelectedMonth(e.target.value)}
              className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-vault-border bg-vault-cream/40 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-vault-brown mb-1.5">Account Scope</label>
            <select
              value={selectedAccountId}
              onChange={e => setSelectedAccountId(e.target.value)}
              className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-vault-border bg-white focus:outline-none"
            >
              <option value="all">Consolidated (All Bank Accounts)</option>
              {accounts.map(a => (
                <option key={a.id} value={a.id}>
                  {a.name} ({a.currency})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Statement Live Preview Table */}
        <div className="border border-vault-border rounded-2xl overflow-hidden">
          <div className="bg-vault-creamLight px-4 py-3 border-b border-vault-border flex items-center justify-between text-xs">
            <span className="font-bold text-vault-brown">
              {statementData?.length || 0} Transactions in Selected Period
            </span>
          </div>

          <div className="max-h-60 overflow-y-auto divide-y divide-vault-border/50 text-xs">
            {(!statementData || statementData.length === 0) ? (
              <p className="p-8 text-center text-vault-subtle">No transactions recorded for this period.</p>
            ) : (
              statementData.map((t: Transaction) => (
                <div key={t.id} className="p-3 flex items-center justify-between hover:bg-vault-cream/30">
                  <div>
                    <span className="font-semibold text-vault-brown block">{t.title}</span>
                    <span className="text-[10px] text-vault-subtle font-mono">{t.date} • {t.categoryName}</span>
                  </div>
                  <span className={`font-mono font-bold ${t.type === 'income' ? 'text-vault-green' : t.type === 'expense' ? 'text-vault-orange' : 'text-vault-brown'}`}>
                    {t.type === 'income' ? '+' : t.type === 'expense' ? '-' : ''}
                    {formatCurrency(t.amount, 'INR')}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* CSV Bank Statement Importer */}
      <div className="bg-white rounded-3xl p-6 lg:p-8 border border-vault-border shadow-soft space-y-6">
        <div className="border-b border-vault-border pb-4">
          <h2 className="text-base font-bold text-vault-brown">Statement CSV Importer with Duplicate Detection</h2>
          <p className="text-xs text-vault-muted">
            Import official bank statement CSVs with custom column mapping, format validation, and duplicate prevention
          </p>
        </div>

        {importStep === 'upload' && (
          <div className="p-8 border-2 border-dashed border-vault-border rounded-3xl text-center space-y-3 bg-vault-cream/20">
            <FileSpreadsheet className="w-10 h-10 text-vault-muted mx-auto" />
            <div>
              <p className="text-sm font-bold text-vault-brown">Select or drop a bank statement file</p>
              <p className="text-xs text-vault-muted">Supports CSV, Excel (.xlsx, .xls) statements</p>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv,.xlsx,.xls"
              onChange={handleCsvFileUpload}
              className="hidden"
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              className="px-5 py-2.5 rounded-xl bg-vault-brown text-white text-xs font-semibold hover:bg-vault-brown-600 transition-colors shadow-soft"
            >
              Choose Statement File
            </button>
          </div>
        )}

        {importStep === 'mapping' && (
          <div className="space-y-4">
            <h3 className="font-bold text-sm text-vault-brown">Map File Columns</h3>
            <p className="text-xs text-vault-muted">
              Map the columns from your uploaded file to the corresponding transaction ledger fields:
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {['title', 'amount', 'date', 'type', 'account', 'category'].map(field => (
                <div key={field} className="p-3 rounded-2xl bg-vault-cream/50 border border-vault-border">
                  <label className="block text-[11px] font-bold text-vault-brown capitalize mb-1">
                    {field} Column *
                  </label>
                  <select
                    value={(columnMapping as any)[field] || ''}
                    onChange={e => setColumnMapping({ ...columnMapping, [field]: e.target.value })}
                    className="w-full text-xs p-2 rounded-xl border border-vault-border bg-white"
                  >
                    <option value="">-- Choose Column --</option>
                    {rawCsvHeaders.map(h => (
                      <option key={h} value={h}>
                        {h}
                      </option>
                    ))}
                  </select>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-end gap-3 pt-3">
              <button
                onClick={() => setImportStep('upload')}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-vault-muted"
              >
                Cancel
              </button>
              <button
                onClick={handlePreviewImport}
                disabled={importing || !columnMapping.title || !columnMapping.amount || !columnMapping.date}
                className="px-5 py-2.5 rounded-xl bg-vault-brown text-white text-xs font-semibold hover:bg-vault-brown-600 disabled:opacity-50"
              >
                {importing ? 'Analyzing...' : 'Preview Validation & Duplicates'}
              </button>
            </div>
          </div>
        )}

        {importStep === 'preview' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-sm text-vault-brown">Import Preview & Duplicate Check</h3>
                <p className="text-xs text-vault-muted">
                  Found {previewRows.length} transactions. {duplicateCount > 0 ? `${duplicateCount} duplicates detected and highlighted in red.` : 'Zero duplicates detected!'}
                </p>
              </div>

              {duplicateCount > 0 && (
                <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-red-100 text-red-800">
                  {duplicateCount} Duplicates Skipped
                </span>
              )}
            </div>

            <div className="max-h-60 overflow-y-auto divide-y divide-vault-border/60 border border-vault-border rounded-2xl">
              {previewRows.map((row, idx) => (
                <div key={idx} className={`p-3 flex items-center justify-between text-xs ${row.isDuplicate ? 'bg-red-50/50' : ''}`}>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-vault-brown">{row.title}</span>
                      {row.isDuplicate && (
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-red-100 text-red-700 uppercase">
                          Duplicate
                        </span>
                      )}
                    </div>
                    <span className="text-[10px] text-vault-subtle font-mono">{row.date} • {row.type}</span>
                  </div>
                  <span className="font-mono font-bold text-vault-brown">
                    ₹{row.amount}
                  </span>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => setImportStep('mapping')}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-vault-muted"
              >
                Back
              </button>
              <button
                onClick={handleCommitImport}
                disabled={importing}
                className="px-5 py-2.5 rounded-xl bg-vault-green text-white text-xs font-semibold hover:bg-vault-green-600 shadow-soft"
              >
                {importing ? 'Importing...' : 'Confirm & Commit To Ledger'}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Database Backup & Restore */}
      <div className="bg-white rounded-3xl p-6 lg:p-8 border border-vault-border shadow-soft space-y-4">
        <div>
          <h2 className="text-base font-bold text-vault-brown">System Backup & Restore</h2>
          <p className="text-xs text-vault-muted">
            Export a full JSON ledger backup with all transactions, obligations, and settings, or restore from an existing file
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
          <div className="p-5 rounded-2xl bg-vault-cream/50 border border-vault-border flex flex-col justify-between space-y-4">
            <div>
              <h3 className="font-bold text-sm text-vault-brown mb-1">Create Full Backup</h3>
              <p className="text-xs text-vault-muted">
                Downloads an encrypted-ready JSON snapshot of your entire database.
              </p>
            </div>
            <a
              href="/api/export?format=json"
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-vault-brown hover:bg-vault-brown-600 text-white text-xs font-semibold transition-colors"
            >
              <Download className="w-4 h-4 text-vault-green" />
              <span>Download JSON Backup</span>
            </a>
          </div>

          <div className="p-5 rounded-2xl bg-vault-cream/50 border border-vault-border flex flex-col justify-between space-y-4">
            <div>
              <h3 className="font-bold text-sm text-vault-brown mb-1">Restore from Backup</h3>
              <p className="text-xs text-vault-muted">
                Replace current records with a previously exported VAULT JSON file.
              </p>
            </div>
            <input
              ref={restoreInputRef}
              type="file"
              accept=".json"
              onChange={handleRestoreBackup}
              className="hidden"
            />
            <button
              onClick={() => restoreInputRef.current?.click()}
              className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-vault-border hover:bg-vault-cream text-vault-brown text-xs font-semibold transition-colors"
            >
              <Upload className="w-4 h-4 text-vault-orange" />
              <span>Restore Database</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
