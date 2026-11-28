import fs from 'fs';
import path from 'path';
import { 
  Account, 
  Transaction, 
  RepaymentObligation, 
  RepaymentRecord, 
  Category, 
  Budget, 
  RecurringTransaction, 
  ExchangeRate, 
  Notification, 
  Settings,
  User,
  Session
} from './types';
import { calculateAccountLedger, round2 } from './ledger';

export interface DatabaseSchema {
  users?: User[];
  sessions?: Session[];
  accounts: Account[];
  transactions: Transaction[];
  repaymentObligations: RepaymentObligation[];
  repaymentRecords: RepaymentRecord[];
  categories: Category[];
  budgets: Budget[];
  recurringTransactions: RecurringTransaction[];
  exchangeRates: ExchangeRate[];
  notifications: Notification[];
  settings: Settings;
}

// In-memory cache for ultra-fast access and serverless fallback
let inMemoryDb: DatabaseSchema | null = null;

// Determine writable DB path (handles local dev and serverless like Vercel / Netlify / AWS Lambda)
function getDbPaths() {
  const localDir = path.join(process.cwd(), 'data');
  const localFile = path.join(localDir, 'vault-db.json');

  const isServerless = !!(
    process.env.VERCEL ||
    process.env.AWS_LAMBDA_FUNCTION_NAME ||
    process.env.NETLIFY
  );

  if (isServerless) {
    const tmpDir = '/tmp';
    const tmpFile = path.join(tmpDir, 'pockmate-vault-db.json');
    return { dir: tmpDir, file: tmpFile, seedFile: localFile };
  }

  return { dir: localDir, file: localFile, seedFile: localFile };
}

const INITIAL_CATEGORIES: Category[] = [
  // Income (Student focused)
  { id: 'cat-inc-1', name: 'Pocket Money from Parents', type: 'income', icon: 'Gift', color: '#87A96B', isCustom: false },
  { id: 'cat-inc-2', name: 'Parents Support / Allowance', type: 'income', icon: 'Briefcase', color: '#10B981', isCustom: false },
  { id: 'cat-inc-3', name: 'Part-time & Tutoring', type: 'income', icon: 'Laptop', color: '#06B6D4', isCustom: false },
  { id: 'cat-inc-4', name: 'College Grant & Scholarship', type: 'income', icon: 'GraduationCap', color: '#8B5CF6', isCustom: false },
  { id: 'cat-inc-5', name: 'Festive Cash Gift', type: 'income', icon: 'Gift', color: '#EC4899', isCustom: false },
  { id: 'cat-inc-6', name: 'Refund & Cashback', type: 'income', icon: 'RotateCcw', color: '#F59E0B', isCustom: false },
  { id: 'cat-inc-7', name: 'Other Income', type: 'income', icon: 'PlusCircle', color: '#6B7280', isCustom: false },

  // Expenses (Student focused)
  { id: 'cat-exp-1', name: 'Food & Canteen', type: 'expense', icon: 'Utensils', color: '#D5851F', isCustom: false },
  { id: 'cat-exp-2', name: 'Books & Study Material', type: 'expense', icon: 'GraduationCap', color: '#8B5CF6', isCustom: false },
  { id: 'cat-exp-3', name: 'Commute & Metro/Bus', type: 'expense', icon: 'Car', color: '#3B82F6', isCustom: false },
  { id: 'cat-exp-4', name: 'Mobile Recharge & Wi-Fi', type: 'expense', icon: 'Smartphone', color: '#10B981', isCustom: false },
  { id: 'cat-exp-5', name: 'Snacks & Chai Hangouts', type: 'expense', icon: 'Utensils', color: '#F59E0B', isCustom: false },
  { id: 'cat-exp-6', name: 'Hostel & Room Living', type: 'expense', icon: 'FileText', color: '#6366F1', isCustom: false },
  { id: 'cat-exp-7', name: 'College Supplies & Xerox', type: 'expense', icon: 'FileText', color: '#06B6D4', isCustom: false },
  { id: 'cat-exp-8', name: 'Entertainment & Outings', type: 'expense', icon: 'Film', color: '#EC4899', isCustom: false },
  { id: 'cat-exp-9', name: 'Online Subscriptions', type: 'expense', icon: 'CreditCard', color: '#6366F1', isCustom: false },
  { id: 'cat-exp-10', name: 'Medicine & Personal Care', type: 'expense', icon: 'HeartPulse', color: '#DC2626', isCustom: false },
  { id: 'cat-exp-11', name: 'Other Expenses', type: 'expense', icon: 'MoreHorizontal', color: '#6B7280', isCustom: false },
];

const INITIAL_EXCHANGE_RATES: ExchangeRate[] = [
  { id: 'rate-cad-inr', fromCurrency: 'CAD', toCurrency: 'INR', rate: 61.50, effectiveDate: '2026-11-28', updatedAt: new Date().toISOString() },
  { id: 'rate-usd-inr', fromCurrency: 'USD', toCurrency: 'INR', rate: 84.50, effectiveDate: '2026-11-28', updatedAt: new Date().toISOString() },
  { id: 'rate-eur-inr', fromCurrency: 'EUR', toCurrency: 'INR', rate: 91.00, effectiveDate: '2026-11-28', updatedAt: new Date().toISOString() },
  { id: 'rate-gbp-inr', fromCurrency: 'GBP', toCurrency: 'INR', rate: 108.00, effectiveDate: '2026-11-28', updatedAt: new Date().toISOString() },
];

export function getInitialData(): DatabaseSchema {
  const now = new Date().toISOString();
  
  const initialAccounts: Account[] = [
    {
      id: 'acc-kotak',
      name: 'Kotak Mahindra Bank',
      bankName: 'Kotak Mahindra Bank',
      nickname: 'Kotak Mahindra Bank',
      accountNumber: '******0602',
      type: 'savings',
      currency: 'INR',
      openingBalance: 47.53,
      currentBalance: 47.53,
      availableBalance: 47.53,
      status: 'active',
      color: '#87A96B',
      icon: 'Landmark',
      notes: 'Main account where parents transfer monthly pocket money',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'acc-sbi',
      name: 'State Bank of India',
      bankName: 'State Bank of India',
      nickname: 'State Bank of India',
      accountNumber: '******7727',
      type: 'savings',
      currency: 'INR',
      openingBalance: 1865,
      currentBalance: 1865,
      availableBalance: 1865,
      status: 'active',
      color: '#1E40AF',
      icon: 'Building',
      notes: 'State Bank of India account for college semester fees, scholarship, and official payments',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'acc-aspire',
      name: 'Aspire Canara Bank',
      bankName: 'Aspire Canara Bank',
      nickname: 'Aspire Canara Bank',
      accountNumber: '******7727',
      type: 'savings',
      currency: 'INR',
      openingBalance: 45274.77,
      currentBalance: 45274.77,
      availableBalance: 45274.77,
      status: 'active',
      color: '#10B981',
      icon: 'Landmark',
      notes: 'Aspire Canara student account in INR',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'acc-canara',
      name: 'Canara Bank',
      bankName: 'Canara Bank',
      nickname: 'Canara Bank',
      accountNumber: '******7727',
      type: 'savings',
      currency: 'INR',
      openingBalance: 1.74,
      currentBalance: 1.74,
      availableBalance: 1.74,
      status: 'active',
      color: '#3B82F6',
      icon: 'Building2',
      notes: 'Semester emergency reserve saved from pocket money',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'acc-jio',
      name: 'Jio Payments Bank',
      bankName: 'Jio Payments Bank',
      nickname: 'Jio Payments Bank',
      accountNumber: '******0602',
      type: 'payments_bank',
      currency: 'INR',
      openingBalance: 35.20,
      currentBalance: 35.20,
      availableBalance: 35.20,
      status: 'active',
      color: '#5A3E2B',
      icon: 'Smartphone',
      notes: 'Daily UPI for college canteen, chai, snacks, and xerox',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'acc-airtel',
      name: 'Airtel Payments Bank',
      bankName: 'Airtel Payments Bank',
      nickname: 'Airtel Wallet',
      accountNumber: '******0121',
      type: 'payments_bank',
      currency: 'INR',
      openingBalance: 1166.90,
      currentBalance: 1166.90,
      availableBalance: 1166.90,
      status: 'active',
      color: '#D5851F',
      icon: 'Radio',
      notes: 'Phone recharge, metro card reload, and utility bills',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'acc-cash',
      name: 'Cash In Hand',
      bankName: 'Physical Wallet',
      nickname: 'Cash In Hand',
      accountNumber: 'Physical Cash',
      type: 'cash',
      currency: 'INR',
      openingBalance: 4500,
      currentBalance: 4500,
      availableBalance: 4500,
      status: 'active',
      color: '#16A34A',
      icon: 'Wallet',
      notes: 'Physical notes & coins in pocket and hostel room for daily auto rickshaw, tea, xerox & emergency [Count: ₹500×8, ₹200×2, ₹100×1]',
      createdAt: now,
      updatedAt: now,
    },
  ];

  const initialSettings: Settings = {
    id: 'vault-settings',
    baseCurrency: 'INR',
    pinProtection: false,
    sessionTimeoutMinutes: 30,
    lowBalanceThreshold: 500,
    unusualSpendingThreshold: 2500,
    notificationPreferences: {
      budgetAlerts: true,
      recurringReminders: true,
      repaymentReminders: true,
      lowBalanceAlerts: true,
      monthlySummary: true,
    },
    isDemoData: false,
    updatedAt: now,
  };

  return {
    accounts: initialAccounts,
    transactions: [],
    repaymentObligations: [],
    repaymentRecords: [],
    categories: INITIAL_CATEGORIES,
    budgets: [
      {
        id: 'bgt-1',
        month: now.slice(0, 7),
        categoryId: 'cat-exp-1', // Food & Canteen
        budgetLimit: 0,
        alertThreshold75: true,
        alertThreshold90: true,
        alertThreshold100: true,
        createdAt: now,
      },
      {
        id: 'bgt-2',
        month: now.slice(0, 7),
        categoryId: 'cat-exp-2', // Books & Study
        budgetLimit: 0,
        alertThreshold75: true,
        alertThreshold90: true,
        alertThreshold100: true,
        createdAt: now,
      },
      {
        id: 'bgt-3',
        month: now.slice(0, 7),
        categoryId: 'cat-exp-4', // Mobile Recharge
        budgetLimit: 0,
        alertThreshold75: true,
        alertThreshold90: true,
        alertThreshold100: true,
        createdAt: now,
      },
      {
        id: 'bgt-4',
        month: now.slice(0, 7),
        categoryId: 'cat-exp-5', // Snacks & Chai
        budgetLimit: 0,
        alertThreshold75: true,
        alertThreshold90: true,
        alertThreshold100: true,
        createdAt: now,
      },
    ],
    recurringTransactions: [
      {
        id: 'rec-1',
        title: 'Monthly Pocket Money from Parents',
        amount: 0,
        type: 'income',
        fromAccountId: null,
        toAccountId: 'acc-kotak',
        categoryId: 'cat-inc-1',
        categoryName: 'Pocket Money from Parents',
        frequency: 'monthly',
        startDate: '2026-11-01',
        nextOccurrence: '2026-12-01',
        status: 'active',
        autoConfirm: false,
        notes: 'Monthly allowance sent by parents to Kotak',
        createdAt: now,
      },
      {
        id: 'rec-mess',
        title: 'Monthly Hostel Mess Fee',
        amount: 0,
        type: 'expense',
        fromAccountId: 'acc-kotak',
        toAccountId: null,
        categoryId: 'cat-exp-6',
        categoryName: 'Hostel & Room Living',
        frequency: 'monthly',
        startDate: '2026-11-01',
        nextOccurrence: '2026-12-01',
        status: 'active',
        autoConfirm: true,
        notes: 'Monthly campus hostel mess & food auto-pay mandate',
        createdAt: now,
      },
      {
        id: 'rec-recharge-jio',
        title: 'Monthly Mobile Recharge (SIM 1)',
        amount: 0,
        type: 'expense',
        fromAccountId: 'acc-jio',
        toAccountId: null,
        categoryId: 'cat-exp-4',
        categoryName: 'Mobile Recharge & Wi-Fi',
        frequency: 'monthly',
        startDate: '2026-11-05',
        nextOccurrence: '2026-12-05',
        status: 'active',
        autoConfirm: true,
        notes: 'SIM 1 (Jio 28-day 1.5GB/day plan) auto-debit',
        createdAt: now,
      },
      {
        id: 'rec-recharge-airtel',
        title: 'Monthly Mobile Recharge (SIM 2)',
        amount: 0,
        type: 'expense',
        fromAccountId: 'acc-airtel',
        toAccountId: null,
        categoryId: 'cat-exp-4',
        categoryName: 'Mobile Recharge & Wi-Fi',
        frequency: 'monthly',
        startDate: '2026-11-08',
        nextOccurrence: '2026-12-08',
        status: 'active',
        autoConfirm: true,
        notes: 'SIM 2 (Airtel 28-day 1.5GB/day plan) auto-debit',
        createdAt: now,
      },
    ],
    exchangeRates: INITIAL_EXCHANGE_RATES,
    notifications: [
      {
        id: 'notif-1',
        title: 'Student Wallet Activated',
        message: 'Your personal 5-bank student wallet is active and fully functional.',
        type: 'summary',
        read: false,
        createdAt: now,
      },
    ],
    settings: initialSettings,
    users: [],
    sessions: [],
  };
}

let isExecuting = false;

export function readDatabase(): DatabaseSchema {
  const { dir, file, seedFile } = getDbPaths();
  try {
    if (!fs.existsSync(dir)) {
      try {
        fs.mkdirSync(dir, { recursive: true });
      } catch (e) {
        // ignore in read-only environment
      }
    }

    if (!fs.existsSync(file)) {
      // Check if bundled seed file exists
      if (seedFile && fs.existsSync(seedFile)) {
        try {
          const rawSeed = fs.readFileSync(seedFile, 'utf-8');
          const parsedSeed = JSON.parse(rawSeed);
          inMemoryDb = parsedSeed;
          try {
            fs.writeFileSync(file, rawSeed, 'utf-8');
          } catch (writeErr) {
            // ignore if serverless
          }
          return parsedSeed;
        } catch (e) {
          // fallback
        }
      }

      if (inMemoryDb) return inMemoryDb;
      const initial = getInitialData();
      inMemoryDb = initial;
      try {
        writeDatabase(initial);
      } catch (e) {}
      return initial;
    }

    const raw = fs.readFileSync(file, 'utf-8');
    const parsed: DatabaseSchema = JSON.parse(raw);

    if (!parsed.users) parsed.users = [];
    if (!parsed.sessions) parsed.sessions = [];
    if (!parsed.accounts) parsed.accounts = [];
    if (!parsed.transactions) parsed.transactions = [];
    if (!parsed.repaymentObligations) parsed.repaymentObligations = [];
    if (!parsed.repaymentRecords) parsed.repaymentRecords = [];
    if (!parsed.budgets) parsed.budgets = [];
    if (!parsed.recurringTransactions) parsed.recurringTransactions = [];
    if (!parsed.notifications) parsed.notifications = [];

    // Recompute current balances for accounts dynamically based on ledger transactions
    for (const acc of parsed.accounts) {
      const summary = calculateAccountLedger(
        acc, 
        parsed.transactions, 
        parsed.repaymentObligations, 
        parsed.settings?.baseCurrency || 'INR', 
        parsed.exchangeRates
      );
      acc.currentBalance = summary.currentBalance;
      acc.availableBalance = summary.availableBalance;
    }

    inMemoryDb = parsed;
    return parsed;
  } catch (err) {
    console.error('Error reading database file, returning in-memory/seed data:', err);
    if (inMemoryDb) return inMemoryDb;
    return getInitialData();
  }
}

export function writeDatabase(data: DatabaseSchema): void {
  // Always update in-memory cache first for instant synchronous availability
  inMemoryDb = JSON.parse(JSON.stringify(data));
  const { dir, file } = getDbPaths();

  try {
    if (!fs.existsSync(dir)) {
      try {
        fs.mkdirSync(dir, { recursive: true });
      } catch (e) {}
    }

    // Try atomic write via temp file first
    try {
      const tempFile = path.join(dir, `vault.${Date.now()}.${Math.random().toString(36).slice(2, 6)}.tmp`);
      fs.writeFileSync(tempFile, JSON.stringify(data, null, 2), 'utf-8');
      fs.renameSync(tempFile, file);
      return;
    } catch (renameErr) {
      // If rename fails (e.g. Windows file locking or cross-device link), fallback to direct write
      fs.writeFileSync(file, JSON.stringify(data, null, 2), 'utf-8');
      return;
    }
  } catch (err) {
    // If disk write fails (e.g. read-only file system on Vercel/serverless)
    try {
      const fallbackFile = '/tmp/pockmate-vault-db.json';
      fs.writeFileSync(fallbackFile, JSON.stringify(data, null, 2), 'utf-8');
    } catch (fallbackErr) {
      console.warn('Could not persist to disk, data kept in memory cache:', err);
    }
  }
}

/**
 * Execute an atomic ledger transaction
 */
export function executeTransaction<T>(callback: (db: DatabaseSchema) => T): T {
  isExecuting = true;
  try {
    const db = readDatabase();
    // Deep clone state for rollback if error occurs
    const clone: DatabaseSchema = JSON.parse(JSON.stringify(db));
    const result = callback(clone);

    // Recalculate account balances before saving
    for (const acc of clone.accounts) {
      const summary = calculateAccountLedger(
        acc, 
        clone.transactions, 
        clone.repaymentObligations, 
        clone.settings?.baseCurrency || 'INR', 
        clone.exchangeRates
      );
      acc.currentBalance = summary.currentBalance;
      acc.availableBalance = summary.availableBalance;
      acc.updatedAt = new Date().toISOString();
    }

    writeDatabase(clone);
    return result;
  } finally {
    isExecuting = false;
  }
}

/**
 * Helper to record a Transfer (atomic between 2 accounts)
 */
export function recordTransfer(params: {
  userId?: string;
  title: string;
  amount: number;
  fromAccountId: string;
  toAccountId: string;
  date: string;
  time?: string;
  paymentMethod?: string;
  notes?: string;
  isRepayable?: boolean;
}): { transaction: Transaction; obligation?: RepaymentObligation } {
  return executeTransaction(db => {
    const fromAcc = db.accounts.find(a => a.id === params.fromAccountId);
    const toAcc = db.accounts.find(a => a.id === params.toAccountId);

    if (!fromAcc) throw new Error('Source bank account not found');
    if (!toAcc) throw new Error('Destination bank account not found');
    if (fromAcc.id === toAcc.id) throw new Error('Source and destination accounts must be different');
    if (params.amount <= 0) throw new Error('Transfer amount must be greater than 0');

    const now = new Date().toISOString();
    const type = params.isRepayable ? 'advance' : 'transfer';
    const resolvedUserId = params.userId || fromAcc.userId || 'usr-azenn';

    const txId = `tx-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const obId = params.isRepayable ? `obl-${Date.now()}-${Math.random().toString(36).slice(2, 7)}` : null;

    const transaction: Transaction = {
      id: txId,
      userId: resolvedUserId,
      title: params.title || (params.isRepayable ? `Advance to ${toAcc.name}` : `Transfer to ${toAcc.name}`),
      amount: round2(params.amount),
      type,
      fromAccountId: fromAcc.id,
      toAccountId: toAcc.id,
      categoryId: params.isRepayable ? 'cat-advance' : 'cat-transfer',
      categoryName: params.isRepayable ? 'Advance (Repayable)' : 'Internal Transfer',
      date: params.date,
      time: params.time || '12:00',
      paymentMethod: (params.paymentMethod as any) || 'Net Banking',
      notes: params.notes || '',
      tags: params.isRepayable ? ['advance', 'repayable'] : ['transfer'],
      status: 'completed',
      isRepayable: !!params.isRepayable,
      obligationId: obId,
      createdAt: now,
      updatedAt: now,
    };

    db.transactions.unshift(transaction);

    let obligation: RepaymentObligation | undefined;
    if (params.isRepayable && obId) {
      obligation = {
        id: obId,
        userId: resolvedUserId,
        advanceTransactionId: txId,
        sourceAccountId: fromAcc.id, // Canara (owed back to Canara)
        destinationAccountId: toAcc.id, // Kotak (received advance)
        originalAmount: round2(params.amount),
        totalRepaid: 0,
        remainingAmount: round2(params.amount),
        status: 'pending',
        advanceDate: params.date,
        notes: params.notes || `Advance of ${params.amount} to be repaid to ${fromAcc.name}`,
        createdAt: now,
        updatedAt: now,
      };
      db.repaymentObligations.unshift(obligation);

      // Add notification
      db.notifications.unshift({
        id: `notif-${Date.now()}`,
        userId: resolvedUserId,
        title: 'New Repayment Obligation Created',
        message: `${toAcc.name} owes ${fromAcc.name} ${fromAcc.currency} ${params.amount}`,
        type: 'repayment',
        read: false,
        createdAt: now,
      });
    }

    return { transaction, obligation };
  });
}

/**
 * Helper to record a Repayment against an existing Obligation (atomic)
 */
export function recordRepayment(params: {
  userId?: string;
  obligationId: string;
  sourceAccountId: string; // Account returning the money (e.g. Kotak)
  destinationAccountId: string; // Account receiving repayment (e.g. Canara)
  amount: number;
  date: string;
  time?: string;
  notes?: string;
}): { transaction: Transaction; record: RepaymentRecord; obligation: RepaymentObligation } {
  return executeTransaction(db => {
    const obligation = db.repaymentObligations.find(o => o.id === params.obligationId);
    if (!obligation) throw new Error('Repayment obligation not found');

    if (obligation.status === 'fully_repaid') {
      throw new Error('This obligation has already been fully repaid');
    }

    const repayAmount = round2(params.amount);
    if (repayAmount <= 0) throw new Error('Repayment amount must be positive');

    if (repayAmount > obligation.remainingAmount) {
      throw new Error(`Repayment amount (${repayAmount}) cannot exceed remaining owed amount (${obligation.remainingAmount})`);
    }

    const sourceAcc = db.accounts.find(a => a.id === params.sourceAccountId);
    const destAcc = db.accounts.find(a => a.id === params.destinationAccountId);
    if (!sourceAcc || !destAcc) throw new Error('Invalid bank accounts selected for repayment');

    const now = new Date().toISOString();
    const resolvedUserId = params.userId || obligation.userId || sourceAcc.userId || 'usr-azenn';
    const txId = `tx-rep-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const recId = `rep-rec-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

    // 1. Record the repayment transfer transaction
    const transaction: Transaction = {
      id: txId,
      userId: resolvedUserId,
      title: `Repayment to ${destAcc.name}`,
      amount: repayAmount,
      type: 'repayment',
      fromAccountId: sourceAcc.id,
      toAccountId: destAcc.id,
      categoryId: 'cat-repayment',
      categoryName: 'Repayment',
      date: params.date,
      time: params.time || '12:00',
      paymentMethod: 'Net Banking',
      notes: params.notes || `Repayment for advance obligation ${obligation.id}`,
      tags: ['repayment', 'linked'],
      status: 'completed',
      obligationId: obligation.id,
      createdAt: now,
      updatedAt: now,
    };
    db.transactions.unshift(transaction);

    // 2. Record repayment audit record
    const record: RepaymentRecord = {
      id: recId,
      userId: resolvedUserId,
      obligationId: obligation.id,
      repaymentTransactionId: txId,
      sourceAccountId: sourceAcc.id,
      destinationAccountId: destAcc.id,
      amount: repayAmount,
      repaymentDate: params.date,
      notes: params.notes || '',
      createdAt: now,
    };
    db.repaymentRecords.unshift(record);

    // 3. Update obligation state atomically
    obligation.totalRepaid = round2(obligation.totalRepaid + repayAmount);
    obligation.remainingAmount = round2(obligation.originalAmount - obligation.totalRepaid);

    if (obligation.remainingAmount <= 0) {
      obligation.remainingAmount = 0;
      obligation.status = 'fully_repaid';
    } else {
      obligation.status = 'partially_repaid';
    }
    obligation.updatedAt = now;

    // Add notification
    db.notifications.unshift({
      id: `notif-${Date.now()}`,
      title: obligation.status === 'fully_repaid' ? 'Obligation Fully Repaid! 🎉' : 'Partial Repayment Recorded',
      message: `Repaid ${destAcc.currency} ${repayAmount} to ${destAcc.name}. Remaining: ${destAcc.currency} ${obligation.remainingAmount}`,
      type: 'repayment',
      read: false,
      createdAt: now,
    });

    return { transaction, record, obligation };
  });
}
