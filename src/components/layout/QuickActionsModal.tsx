'use client';

import React, { useState, useEffect } from 'react';
import {
  X,
  Plus,
  TrendingUp,
  TrendingDown,
  ArrowLeftRight,
  HandCoins,
  Wallet,
  ShieldAlert,
  CheckCircle2,
} from 'lucide-react';
import { Account, Category, RepaymentObligation } from '@/lib/types';
import { formatCurrency } from '@/lib/utils';

interface QuickActionsModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultTab?: 'income' | 'expense' | 'transfer' | 'advance' | 'repayment' | 'account';
  onSuccess?: () => void;
}

export function QuickActionsModal({
  isOpen,
  onClose,
  defaultTab = 'expense',
  onSuccess,
}: QuickActionsModalProps) {
  const [activeTab, setActiveTab] = useState<'income' | 'expense' | 'transfer' | 'advance' | 'repayment' | 'account'>(defaultTab);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [obligations, setObligations] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Form states
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [fromAccountId, setFromAccountId] = useState('');
  const [toAccountId, setToAccountId] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [notes, setNotes] = useState('');
  const [referenceId, setReferenceId] = useState('');

  // Repayment specific
  const [selectedObligationId, setSelectedObligationId] = useState('');

  // Account specific
  const [accName, setAccName] = useState('');
  const [accBankName, setAccBankName] = useState('');
  const [accNickname, setAccNickname] = useState('');
  const [accType, setAccType] = useState('savings');
  const [accCurrency, setAccCurrency] = useState('INR');
  const [accOpeningBal, setAccOpeningBal] = useState('');
  const [accColor, setAccColor] = useState('#87A96B');

  useEffect(() => {
    if (defaultTab) setActiveTab(defaultTab);
  }, [defaultTab]);

  useEffect(() => {
    if (isOpen) {
      loadData();
      setError('');
      setSuccessMsg('');
    }
  }, [isOpen]);

  const loadData = async () => {
    try {
      const accRes = await fetch('/api/accounts');
      const accData = await accRes.json();
      if (accData.success && Array.isArray(accData.data)) {
        const active = accData.data.map((d: any) => d.account).filter((a: any) => a && a.status === 'active');
        setAccounts(active);
        if (active.length > 0) {
          setFromAccountId(prev => prev || active[0].id);
          setToAccountId(prev => prev || (active.length > 1 ? active[1].id : active[0].id));
        }
      }

      const sumRes = await fetch('/api/summary');
      const sumData = await sumRes.json();
      if (sumData.success && sumData.data?.categories) {
        setCategories(sumData.data.categories);
        const targetType = activeTab === 'income' ? 'income' : 'expense';
        const matching = sumData.data.categories.filter((c: any) => c.type === targetType);
        if (matching.length > 0) {
          setCategoryId(prev => prev || matching[0].id);
        }
      }

      const repRes = await fetch('/api/repayments');
      const repData = await repRes.json();
      if (repData.success && repData.data?.obligations) {
        const pending = repData.data.obligations.filter((o: any) => o.status !== 'fully_repaid');
        setObligations(pending);
        if (pending.length > 0) {
          setSelectedObligationId(pending[0].id);
          setFromAccountId(pending[0].destinationAccountId);
          setToAccountId(pending[0].sourceAccountId);
          setAmount(String(pending[0].remainingAmount));
        }
      }
    } catch (e) {
      console.error('Failed to load modal data:', e);
    }
  };

  const handleTabChange = (tab: 'income' | 'expense' | 'transfer' | 'advance' | 'repayment' | 'account') => {
    setActiveTab(tab);
    setError('');
    setSuccessMsg('');
    if (tab === 'income' || tab === 'expense') {
      const matchingCats = categories.filter(c => c.type === tab);
      if (matchingCats.length > 0) {
        setCategoryId(matchingCats[0].id);
      }
    }
  };

  const handleObligationChange = (oblId: string) => {
    setSelectedObligationId(oblId);
    const obl = obligations.find(o => o.id === oblId);
    if (obl) {
      setFromAccountId(obl.destinationAccountId);
      setToAccountId(obl.sourceAccountId);
      setAmount(String(obl.remainingAmount));
    }
  };

  const resetForm = () => {
    setTitle('');
    setAmount('');
    setNotes('');
    setReferenceId('');
    setError('');
    setSuccessMsg('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccessMsg('');

    try {
      if (activeTab === 'income' || activeTab === 'expense') {
        const cleanAmount = Number(String(amount).replace(/[^0-9.]/g, ''));
        if (!title.trim() || !cleanAmount || cleanAmount <= 0) {
          throw new Error('Please enter a valid title and positive amount');
        }

        const effectiveFrom = activeTab === 'expense' ? (fromAccountId || accounts[0]?.id || '') : null;
        const effectiveTo = activeTab === 'income' ? (toAccountId || accounts[0]?.id || '') : null;
        
        // Find matching category or fallback
        const matchingCats = categories.filter(c => c.type === activeTab);
        let effectiveCatId = categoryId;
        if (!effectiveCatId || !matchingCats.some(c => c.id === effectiveCatId)) {
          effectiveCatId = matchingCats[0]?.id || 'cat-custom';
        }
        const cat = categories.find(c => c.id === effectiveCatId);

        const payload = {
          title: title.trim(),
          amount: cleanAmount,
          type: activeTab,
          fromAccountId: effectiveFrom,
          toAccountId: effectiveTo,
          categoryId: effectiveCatId,
          categoryName: cat?.name || (activeTab === 'income' ? 'Pocket Money / Income' : 'General Expense'),
          date: date || new Date().toISOString().slice(0, 10),
          paymentMethod: paymentMethod || 'UPI',
          notes: notes.trim(),
          referenceId: referenceId.trim(),
        };

        const res = await fetch('/api/transactions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        const json = await res.json();
        if (!json.success) throw new Error(json.error || 'Failed to save transaction');

        setSuccessMsg(`${activeTab === 'income' ? 'Income' : 'Expense'} recorded successfully!`);
      } else if (activeTab === 'transfer' || activeTab === 'advance') {
        const cleanAmount = Number(String(amount).replace(/[^0-9.]/g, ''));
        if (!cleanAmount || cleanAmount <= 0) throw new Error('Please enter a positive amount');
        const effectiveFrom = fromAccountId || accounts[0]?.id;
        const effectiveTo = toAccountId || (accounts.length > 1 ? accounts[1]?.id : accounts[0]?.id);
        if (effectiveFrom === effectiveTo) throw new Error('Source and destination accounts must be different');

        const payload = {
          title: title.trim() || (activeTab === 'advance' ? 'Advance to Bank' : 'Internal Transfer'),
          amount: cleanAmount,
          fromAccountId: effectiveFrom,
          toAccountId: effectiveTo,
          date: date || new Date().toISOString().slice(0, 10),
          paymentMethod: paymentMethod || 'UPI',
          notes: notes.trim(),
          isRepayable: activeTab === 'advance',
        };

        const res = await fetch('/api/transfers', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        const json = await res.json();
        if (!json.success) throw new Error(json.error || 'Transfer failed');

        setSuccessMsg(activeTab === 'advance' ? 'Repayable advance recorded with obligation!' : 'Internal transfer completed!');
      } else if (activeTab === 'repayment') {
        if (!selectedObligationId) throw new Error('Please select an active repayment obligation');
        const cleanAmount = Number(String(amount).replace(/[^0-9.]/g, ''));
        if (!cleanAmount || cleanAmount <= 0) throw new Error('Please enter a valid repayment amount');

        const payload = {
          obligationId: selectedObligationId,
          sourceAccountId: fromAccountId,
          destinationAccountId: toAccountId,
          amount: cleanAmount,
          date: date || new Date().toISOString().slice(0, 10),
          notes: notes.trim(),
        };

        const res = await fetch('/api/repayments', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        const json = await res.json();
        if (!json.success) throw new Error(json.error || 'Repayment failed');

        setSuccessMsg('Repayment recorded and obligation balance updated!');
      } else if (activeTab === 'account') {
        if (!accName.trim() || !accBankName.trim()) throw new Error('Account and Bank Name are required');

        const payload = {
          name: accName.trim(),
          bankName: accBankName.trim(),
          nickname: accNickname.trim() || accName.trim(),
          type: accType,
          currency: accCurrency,
          openingBalance: Number(accOpeningBal) || 0,
          color: accColor,
          notes: notes.trim(),
        };

        const res = await fetch('/api/accounts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        const json = await res.json();
        if (!json.success) throw new Error(json.error || 'Failed to register account');

        setSuccessMsg('New bank account registered successfully!');
      }

      window.dispatchEvent(new Event('vault-data-updated'));
      if (onSuccess) onSuccess();
      setTimeout(() => {
        resetForm();
        onClose();
      }, 1000);
    } catch (err: any) {
      setError(err.message || 'Operation failed');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-vault-brown/50 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-3xl shadow-dropdown border border-vault-border w-full max-w-lg overflow-hidden flex flex-col max-h-[92vh]">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-vault-border flex items-center justify-between bg-vault-creamLight">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-vault-brown flex items-center justify-center text-vault-green">
              <Plus className="w-4 h-4 stroke-[3]" />
            </div>
            <div>
              <h3 className="font-bold text-base text-vault-brown">Financial Quick Action</h3>
              <p className="text-xs text-vault-muted">Record atomic movement in ledger</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-vault-muted hover:text-vault-brown hover:bg-vault-cream rounded-xl transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Selection */}
        <div className="flex overflow-x-auto border-b border-vault-border bg-vault-cream/50 px-3 py-2 gap-1.5 scrollbar-none">
          <button
            type="button"
            onClick={() => handleTabChange('expense')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 shrink-0 transition-all ${
              activeTab === 'expense'
                ? 'bg-vault-brown text-white shadow-sm'
                : 'text-vault-muted hover:bg-vault-cream hover:text-vault-brown'
            }`}
          >
            <TrendingDown className="w-3.5 h-3.5 text-vault-orange" />
            <span>Expense</span>
          </button>

          <button
            type="button"
            onClick={() => handleTabChange('income')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 shrink-0 transition-all ${
              activeTab === 'income'
                ? 'bg-vault-brown text-white shadow-sm'
                : 'text-vault-muted hover:bg-vault-cream hover:text-vault-brown'
            }`}
          >
            <TrendingUp className="w-3.5 h-3.5 text-vault-green" />
            <span>Income</span>
          </button>

          <button
            type="button"
            onClick={() => handleTabChange('transfer')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 shrink-0 transition-all ${
              activeTab === 'transfer'
                ? 'bg-vault-brown text-white shadow-sm'
                : 'text-vault-muted hover:bg-vault-cream hover:text-vault-brown'
            }`}
          >
            <ArrowLeftRight className="w-3.5 h-3.5 text-vault-green" />
            <span>Transfer</span>
          </button>

          <button
            type="button"
            onClick={() => handleTabChange('advance')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 shrink-0 transition-all ${
              activeTab === 'advance'
                ? 'bg-vault-brown text-white shadow-sm'
                : 'text-vault-muted hover:bg-vault-cream hover:text-vault-brown'
            }`}
          >
            <HandCoins className="w-3.5 h-3.5 text-vault-orange" />
            <span>Advance</span>
          </button>

          <button
            type="button"
            onClick={() => handleTabChange('repayment')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 shrink-0 transition-all ${
              activeTab === 'repayment'
                ? 'bg-vault-brown text-white shadow-sm'
                : 'text-vault-muted hover:bg-vault-cream hover:text-vault-brown'
            }`}
          >
            <HandCoins className="w-3.5 h-3.5 text-emerald-400" />
            <span>Repayment</span>
          </button>

          <button
            type="button"
            onClick={() => handleTabChange('account')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 shrink-0 transition-all ${
              activeTab === 'account'
                ? 'bg-vault-brown text-white shadow-sm'
                : 'text-vault-muted hover:bg-vault-cream hover:text-vault-brown'
            }`}
          >
            <Wallet className="w-3.5 h-3.5 text-vault-green" />
            <span>Account</span>
          </button>
        </div>

        {/* Modal Form Content */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-4 flex-1">
          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 shrink-0 text-red-600" />
              <span>{error}</span>
            </div>
          )}

          {successMsg && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* TAB 1 & 2: Income / Expense */}
          {(activeTab === 'income' || activeTab === 'expense') && (
            <>
              <div>
                <label className="block text-xs font-semibold text-vault-brown mb-1.5">
                  Transaction Title *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  placeholder={activeTab === 'income' ? 'e.g. Pocket Money from Parents, Allowance, Gift' : 'e.g. College Canteen, Books, Mobile Recharge'}
                  className="w-full text-sm px-3.5 py-2.5 rounded-xl border border-vault-border focus:border-vault-brown focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-vault-brown mb-1.5">
                    Amount *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={amount}
                    onChange={e => setAmount(e.target.value)}
                    placeholder="0.00"
                    className="w-full text-sm px-3.5 py-2.5 rounded-xl border border-vault-border focus:border-vault-brown focus:outline-none font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-vault-brown mb-1.5">
                    {activeTab === 'income' ? 'Deposit To Account *' : 'Pay From Account *'}
                  </label>
                  <select
                    value={activeTab === 'income' ? toAccountId : fromAccountId}
                    onChange={e => activeTab === 'income' ? setToAccountId(e.target.value) : setFromAccountId(e.target.value)}
                    className="w-full text-sm px-3 py-2.5 rounded-xl border border-vault-border focus:border-vault-brown focus:outline-none bg-white"
                  >
                    {accounts.map(acc => (
                      <option key={acc.id} value={acc.id}>
                        {acc.name} ({acc.currency})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-vault-brown mb-1.5">
                    Category
                  </label>
                  <select
                    value={categoryId}
                    onChange={e => setCategoryId(e.target.value)}
                    className="w-full text-sm px-3 py-2.5 rounded-xl border border-vault-border focus:border-vault-brown focus:outline-none bg-white"
                  >
                    {categories
                      .filter(c => c.type === activeTab)
                      .map(c => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-vault-brown mb-1.5">
                    Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={date}
                    onChange={e => setDate(e.target.value)}
                    className="w-full text-sm px-3.5 py-2.5 rounded-xl border border-vault-border focus:border-vault-brown focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-vault-brown mb-1.5">
                    Payment Method
                  </label>
                  <select
                    value={paymentMethod}
                    onChange={e => setPaymentMethod(e.target.value)}
                    className="w-full text-sm px-3 py-2.5 rounded-xl border border-vault-border focus:border-vault-brown focus:outline-none bg-white"
                  >
                    <option value="UPI">UPI</option>
                    <option value="Net Banking">Net Banking</option>
                    <option value="Debit Card">Debit Card</option>
                    <option value="Credit Card">Credit Card</option>
                    <option value="IMPS/NEFT">IMPS / NEFT</option>
                    <option value="Cash">Cash</option>
                    <option value="Wire">International Wire</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-vault-brown mb-1.5">
                    Ref ID / UTR (optional)
                  </label>
                  <input
                    type="text"
                    value={referenceId}
                    onChange={e => setReferenceId(e.target.value)}
                    placeholder="e.g. UPI-998822"
                    className="w-full text-sm px-3.5 py-2.5 rounded-xl border border-vault-border focus:border-vault-brown focus:outline-none"
                  />
                </div>
              </div>
            </>
          )}

          {/* TAB 3 & 4: Internal Transfer / Repayable Advance */}
          {(activeTab === 'transfer' || activeTab === 'advance') && (
            <>
              {activeTab === 'advance' && (
                <div className="p-3 rounded-2xl bg-vault-orange/10 border border-vault-orange/20 text-xs text-vault-brown leading-relaxed">
                  <span className="font-bold text-vault-orange">Repayable Advance Rule:</span> This will transfer money between your accounts and automatically create an outstanding obligation owed back to the source bank without artificially counting as an expense.
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-vault-brown mb-1.5">
                    Transfer From Bank *
                  </label>
                  <select
                    value={fromAccountId}
                    onChange={e => setFromAccountId(e.target.value)}
                    className="w-full text-sm px-3 py-2.5 rounded-xl border border-vault-border focus:border-vault-brown focus:outline-none bg-white"
                  >
                    {accounts.map(acc => (
                      <option key={acc.id} value={acc.id}>
                        {acc.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-vault-brown mb-1.5">
                    Transfer To Bank *
                  </label>
                  <select
                    value={toAccountId}
                    onChange={e => setToAccountId(e.target.value)}
                    className="w-full text-sm px-3 py-2.5 rounded-xl border border-vault-border focus:border-vault-brown focus:outline-none bg-white"
                  >
                    {accounts.map(acc => (
                      <option key={acc.id} value={acc.id}>
                        {acc.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-vault-brown mb-1.5">
                    Amount *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={amount}
                    onChange={e => setAmount(e.target.value)}
                    placeholder="0.00"
                    className="w-full text-sm px-3.5 py-2.5 rounded-xl border border-vault-border focus:border-vault-brown focus:outline-none font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-vault-brown mb-1.5">
                    Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={date}
                    onChange={e => setDate(e.target.value)}
                    className="w-full text-sm px-3.5 py-2.5 rounded-xl border border-vault-border focus:border-vault-brown focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-vault-brown mb-1.5">
                  Transfer Description / Purpose
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  placeholder={activeTab === 'advance' ? 'e.g. Emergency reserve advance for bills' : 'e.g. Monthly wallet reload'}
                  className="w-full text-sm px-3.5 py-2.5 rounded-xl border border-vault-border focus:border-vault-brown focus:outline-none"
                />
              </div>
            </>
          )}

          {/* TAB 5: Repayment */}
          {activeTab === 'repayment' && (
            <>
              {obligations.length === 0 ? (
                <div className="p-8 text-center text-vault-muted text-xs">
                  <p className="font-semibold text-vault-brown mb-1">No Active Obligations</p>
                  <p>All historical advances are currently 100% repaid. Create a repayable advance first.</p>
                </div>
              ) : (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-vault-brown mb-1.5">
                      Select Repayment Obligation *
                    </label>
                    <select
                      value={selectedObligationId}
                      onChange={e => handleObligationChange(e.target.value)}
                      className="w-full text-sm px-3 py-2.5 rounded-xl border border-vault-border focus:border-vault-brown focus:outline-none bg-white font-medium"
                    >
                      {obligations.map(obl => (
                        <option key={obl.id} value={obl.id}>
                          Owed to {obl.sourceAccountName} by {obl.destinationAccountName} (Remaining: {formatCurrency(obl.remainingAmount, obl.currency)})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-vault-brown mb-1.5">
                        Repay From Bank (Borrower)
                      </label>
                      <select
                        value={fromAccountId}
                        onChange={e => setFromAccountId(e.target.value)}
                        className="w-full text-sm px-3 py-2.5 rounded-xl border border-vault-border focus:border-vault-brown focus:outline-none bg-white"
                      >
                        {accounts.map(acc => (
                          <option key={acc.id} value={acc.id}>
                            {acc.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-vault-brown mb-1.5">
                        Repay To Bank (Lender)
                      </label>
                      <select
                        value={toAccountId}
                        onChange={e => setToAccountId(e.target.value)}
                        className="w-full text-sm px-3 py-2.5 rounded-xl border border-vault-border focus:border-vault-brown focus:outline-none bg-white"
                      >
                        {accounts.map(acc => (
                          <option key={acc.id} value={acc.id}>
                            {acc.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-vault-brown mb-1.5">
                        Repayment Amount *
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        required
                        value={amount}
                        onChange={e => setAmount(e.target.value)}
                        placeholder="0.00"
                        className="w-full text-sm px-3.5 py-2.5 rounded-xl border border-vault-border focus:border-vault-brown focus:outline-none font-mono"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-vault-brown mb-1.5">
                        Repayment Date *
                      </label>
                      <input
                        type="date"
                        required
                        value={date}
                        onChange={e => setDate(e.target.value)}
                        className="w-full text-sm px-3.5 py-2.5 rounded-xl border border-vault-border focus:border-vault-brown focus:outline-none"
                      />
                    </div>
                  </div>
                </>
              )}
            </>
          )}

          {/* TAB 6: Add Account */}
          {activeTab === 'account' && (
            <>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-vault-brown mb-1.5">
                    Account Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={accName}
                    onChange={e => setAccName(e.target.value)}
                    placeholder="e.g. HDFC Salary Account"
                    className="w-full text-sm px-3.5 py-2.5 rounded-xl border border-vault-border focus:border-vault-brown focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-vault-brown mb-1.5">
                    Bank Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={accBankName}
                    onChange={e => setAccBankName(e.target.value)}
                    placeholder="e.g. HDFC Bank"
                    className="w-full text-sm px-3.5 py-2.5 rounded-xl border border-vault-border focus:border-vault-brown focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-vault-brown mb-1.5">
                    Account Type
                  </label>
                  <select
                    value={accType}
                    onChange={e => setAccType(e.target.value)}
                    className="w-full text-sm px-3 py-2.5 rounded-xl border border-vault-border focus:border-vault-brown focus:outline-none bg-white"
                  >
                    <option value="savings">Savings</option>
                    <option value="checking">Checking</option>
                    <option value="current">Current</option>
                    <option value="salary">Salary</option>
                    <option value="payments_bank">Payments Bank</option>
                    <option value="credit">Credit Card</option>
                    <option value="cash">Cash Wallet</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-vault-brown mb-1.5">
                    Currency *
                  </label>
                  <select
                    value={accCurrency}
                    onChange={e => setAccCurrency(e.target.value)}
                    className="w-full text-sm px-3 py-2.5 rounded-xl border border-vault-border focus:border-vault-brown focus:outline-none bg-white"
                  >
                    <option value="INR">INR (₹)</option>
                    <option value="CAD">CAD ($)</option>
                    <option value="USD">USD ($)</option>
                    <option value="EUR">EUR (€)</option>
                    <option value="GBP">GBP (£)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-vault-brown mb-1.5">
                    Opening Balance
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={accOpeningBal}
                    onChange={e => setAccOpeningBal(e.target.value)}
                    placeholder="0.00"
                    className="w-full text-sm px-3.5 py-2.5 rounded-xl border border-vault-border focus:border-vault-brown focus:outline-none font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-vault-brown mb-1.5">
                    Nickname (optional)
                  </label>
                  <input
                    type="text"
                    value={accNickname}
                    onChange={e => setAccNickname(e.target.value)}
                    placeholder="e.g. Daily UPI"
                    className="w-full text-sm px-3.5 py-2.5 rounded-xl border border-vault-border focus:border-vault-brown focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-vault-brown mb-1.5">
                    Card / Accent Color
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={accColor}
                      onChange={e => setAccColor(e.target.value)}
                      className="w-10 h-10 p-1 rounded-xl border border-vault-border cursor-pointer bg-white"
                    />
                    <span className="text-xs font-mono text-vault-muted uppercase">{accColor}</span>
                  </div>
                </div>
              </div>
            </>
          )}

          {/* Common Notes field */}
          <div>
            <label className="block text-xs font-semibold text-vault-brown mb-1.5">
              Internal Notes (optional)
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={e => setNotes(e.target.value)}
              placeholder="Add memo or audit context..."
              className="w-full text-sm px-3.5 py-2 rounded-xl border border-vault-border focus:border-vault-brown focus:outline-none resize-none"
            />
          </div>

          {/* Submit Buttons */}
          <div className="pt-2 flex items-center justify-end gap-3 border-t border-vault-border">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-xs font-semibold text-vault-muted hover:text-vault-brown hover:bg-vault-cream transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || (activeTab === 'repayment' && obligations.length === 0)}
              className="px-5 py-2.5 rounded-xl bg-vault-brown hover:bg-vault-brown-600 text-white text-xs font-semibold shadow-soft transition-all active:scale-95 disabled:opacity-50"
            >
              {loading ? 'Processing...' : 'Confirm Entry'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
