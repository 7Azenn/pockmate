export type Currency = 'INR' | 'CAD' | 'USD' | 'EUR' | 'GBP';

export interface User {
  id: string;
  email: string;
  username: string;
  fullName: string;
  passwordHash: string;
  salt: string;
  avatar?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Session {
  id: string;
  userId: string;
  token: string;
  expiresAt: string;
  createdAt: string;
}

export type AccountType = 
  | 'savings' 
  | 'checking' 
  | 'current' 
  | 'salary' 
  | 'payments_bank' 
  | 'credit' 
  | 'cash';

export type AccountStatus = 'active' | 'archived';

export interface Account {
  id: string;
  userId?: string;
  name: string;
  bankName: string;
  nickname: string;
  accountNumber?: string;
  type: AccountType;
  currency: Currency;
  openingBalance: number;
  currentBalance: number;
  availableBalance: number;
  status: AccountStatus;
  color: string;
  icon: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export type TransactionType = 'income' | 'expense' | 'transfer' | 'advance' | 'repayment';
export type TransactionStatus = 'completed' | 'pending' | 'cleared';
export type PaymentMethod = 
  | 'UPI' 
  | 'Net Banking' 
  | 'Debit Card' 
  | 'Credit Card' 
  | 'IMPS/NEFT' 
  | 'Cash' 
  | 'Wire' 
  | 'Cheque' 
  | 'Other';

export interface Transaction {
  id: string;
  userId?: string;
  title: string;
  amount: number;
  type: TransactionType;
  fromAccountId: string | null;
  toAccountId: string | null;
  categoryId: string;
  categoryName: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  paymentMethod: PaymentMethod;
  notes: string;
  tags: string[];
  receiptUrl?: string | null;
  referenceId?: string;
  status: TransactionStatus;
  isRepayable?: boolean;
  obligationId?: string | null;
  createdAt: string;
  updatedAt: string;
}

export type ObligationStatus = 'pending' | 'partially_repaid' | 'fully_repaid';

export interface RepaymentObligation {
  id: string;
  userId?: string;
  advanceTransactionId: string;
  sourceAccountId: string; // Account that lent money (owed to this account)
  destinationAccountId: string; // Account that borrowed money (owes money)
  originalAmount: number;
  totalRepaid: number;
  remainingAmount: number;
  status: ObligationStatus;
  advanceDate: string;
  dueDate?: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface RepaymentRecord {
  id: string;
  userId?: string;
  obligationId: string;
  repaymentTransactionId: string;
  sourceAccountId: string; // Account repaying
  destinationAccountId: string; // Account receiving repayment
  amount: number;
  repaymentDate: string;
  notes: string;
  createdAt: string;
}

export interface Category {
  id: string;
  name: string;
  type: 'income' | 'expense';
  icon: string;
  color: string;
  isCustom: boolean;
  budgetLimit?: number;
}

export interface Budget {
  id: string;
  userId?: string;
  month: string; // YYYY-MM
  categoryId: string;
  accountId?: string | null;
  budgetLimit: number;
  alertThreshold75: boolean;
  alertThreshold90: boolean;
  alertThreshold100: boolean;
  createdAt: string;
}

export interface RecurringTransaction {
  id: string;
  userId?: string;
  title: string;
  amount: number;
  type: TransactionType;
  fromAccountId: string | null;
  toAccountId: string | null;
  categoryId: string;
  categoryName: string;
  frequency: 'daily' | 'weekly' | 'monthly' | 'yearly';
  startDate: string;
  nextOccurrence: string;
  status: 'active' | 'paused';
  autoConfirm: boolean;
  notes: string;
  lastExecuted?: string;
  createdAt: string;
}

export interface ExchangeRate {
  id: string;
  fromCurrency: Currency;
  toCurrency: Currency;
  rate: number;
  effectiveDate: string;
  updatedAt: string;
}

export type NotificationType = 
  | 'budget' 
  | 'repayment' 
  | 'recurring' 
  | 'unusual_spending' 
  | 'low_balance' 
  | 'summary'
  | 'cash'
  | 'transfer'
  | 'general';

export interface Notification {
  id: string;
  userId?: string;
  title: string;
  message: string;
  type: NotificationType;
  read: boolean;
  link?: string;
  createdAt: string;
}

export interface NotificationPreferences {
  budgetAlerts: boolean;
  recurringReminders: boolean;
  repaymentReminders: boolean;
  lowBalanceAlerts: boolean;
  monthlySummary: boolean;
}

export interface Settings {
  id: string;
  userId?: string;
  baseCurrency: Currency;
  pinProtection: boolean;
  pinHash?: string;
  sessionTimeoutMinutes: number;
  lowBalanceThreshold: number;
  unusualSpendingThreshold: number;
  notificationPreferences: NotificationPreferences;
  isDemoData: boolean;
  updatedAt: string;
}

export interface FinancialSummary {
  totalNetWorth: number;
  totalAcrossAccounts: number;
  totalIncomeMonth: number;
  totalExpenseMonth: number;
  totalTransfersMonth: number;
  totalToBeRepaid: number;
  totalAlreadyRepaid: number;
  availableMoney: number;
  monthlySavings: number;
  savingsRate: number;
  currency: Currency;
  totalCashInHand?: number;
  totalBankBalance?: number;
}

export interface AccountLedgerSummary {
  account: Account;
  openingBalance: number;
  currentBalance: number;
  availableBalance: number;
  convertedBalance: number; // In Base Currency
  exchangeRate: number;
  totalReceived: number;
  totalSpent: number;
  totalTransferredIn: number;
  totalTransferredOut: number;
  owedToThisAccount: number;
  thisAccountOwes: number;
}
