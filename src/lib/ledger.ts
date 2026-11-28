import { 
  Account, 
  Transaction, 
  RepaymentObligation, 
  ExchangeRate, 
  Currency, 
  AccountLedgerSummary, 
  FinancialSummary 
} from './types';

/**
 * Ensures high financial arithmetic precision by rounding to 2 decimal places
 */
export function round2(num: number): number {
  return Math.round((num + Number.EPSILON) * 100) / 100;
}

/**
 * Currency conversion using stored exchange rates table
 */
export function convertCurrency(
  amount: number,
  from: Currency,
  to: Currency,
  rates: ExchangeRate[]
): { converted: number; rate: number } {
  if (from === to) return { converted: round2(amount), rate: 1.0 };

  // Direct rate from -> to
  const direct = rates.find(r => r.fromCurrency === from && r.toCurrency === to);
  if (direct) {
    return { converted: round2(amount * direct.rate), rate: direct.rate };
  }

  // Inverse rate to -> from
  const inverse = rates.find(r => r.fromCurrency === to && r.toCurrency === from);
  if (inverse && inverse.rate > 0) {
    const calculatedRate = round2(1 / inverse.rate);
    return { converted: round2(amount / inverse.rate), rate: calculatedRate };
  }

  // Triangulation via base currency (INR)
  if (from !== 'INR' && to !== 'INR') {
    const fromToInr = rates.find(r => r.fromCurrency === from && r.toCurrency === 'INR');
    const toToInr = rates.find(r => r.fromCurrency === to && r.toCurrency === 'INR');
    if (fromToInr && toToInr && toToInr.rate > 0) {
      const rate = fromToInr.rate / toToInr.rate;
      return { converted: round2(amount * rate), rate: round2(rate) };
    }
  }

  // Fallback default
  return { converted: round2(amount), rate: 1.0 };
}

/**
 * Computes exact ledger balance for an account from first principles
 */
export function calculateAccountLedger(
  account: Account,
  transactions: Transaction[],
  obligations: RepaymentObligation[],
  baseCurrency: Currency = 'INR',
  rates: ExchangeRate[] = []
): AccountLedgerSummary {
  const opening = round2(account.openingBalance || 0);

  let totalReceived = 0; // Income
  let totalSpent = 0; // Expense
  let totalTransferredIn = 0; // Transfers, advances, repayments received
  let totalTransferredOut = 0; // Transfers, advances, repayments sent

  for (const t of transactions) {
    if (t.status === 'pending') continue;

    const amt = round2(t.amount || 0);

    if (t.type === 'income' && t.toAccountId === account.id) {
      totalReceived = round2(totalReceived + amt);
    } else if (t.type === 'expense' && t.fromAccountId === account.id) {
      totalSpent = round2(totalSpent + amt);
    } else if (['transfer', 'advance', 'repayment'].includes(t.type)) {
      if (t.toAccountId === account.id) {
        totalTransferredIn = round2(totalTransferredIn + amt);
      }
      if (t.fromAccountId === account.id) {
        totalTransferredOut = round2(totalTransferredOut + amt);
      }
    }
  }

  const currentBalance = round2(opening + totalReceived + totalTransferredIn - totalSpent - totalTransferredOut);
  const availableBalance = currentBalance;

  // Obligations owed to this account (money lent out)
  const owedToThisAccount = round2(
    obligations
      .filter(o => o.sourceAccountId === account.id && o.status !== 'fully_repaid')
      .reduce((sum, o) => sum + (o.remainingAmount || 0), 0)
  );

  // Obligations this account owes to others (money borrowed)
  const thisAccountOwes = round2(
    obligations
      .filter(o => o.destinationAccountId === account.id && o.status !== 'fully_repaid')
      .reduce((sum, o) => sum + (o.remainingAmount || 0), 0)
  );

  const { converted, rate } = convertCurrency(currentBalance, account.currency, baseCurrency, rates);

  return {
    account,
    openingBalance: opening,
    currentBalance,
    availableBalance,
    convertedBalance: converted,
    exchangeRate: rate,
    totalReceived,
    totalSpent,
    totalTransferredIn,
    totalTransferredOut,
    owedToThisAccount,
    thisAccountOwes,
  };
}

/**
 * Calculates global consolidated financial position across all accounts
 */
export function calculateFinancialSummary(
  accounts: Account[],
  transactions: Transaction[],
  obligations: RepaymentObligation[],
  baseCurrency: Currency = 'INR',
  rates: ExchangeRate[] = [],
  filterMonth?: string // YYYY-MM
): FinancialSummary {
  // Current month string if not provided
  const targetMonth = filterMonth || new Date().toISOString().slice(0, 7);

  // Consolidated Net Worth across all active accounts
  let totalNetWorth = 0;
  let totalCashInHand = 0;
  let totalBankBalance = 0;
  for (const acc of accounts) {
    if (acc.status === 'archived') continue;
    const ledger = calculateAccountLedger(acc, transactions, obligations, baseCurrency, rates);
    totalNetWorth = round2(totalNetWorth + ledger.convertedBalance);
    if (acc.type === 'cash') {
      totalCashInHand = round2(totalCashInHand + ledger.convertedBalance);
    } else {
      totalBankBalance = round2(totalBankBalance + ledger.convertedBalance);
    }
  }

  let totalIncomeMonth = 0;
  let totalExpenseMonth = 0;
  let totalTransfersMonth = 0;

  for (const t of transactions) {
    if (t.status === 'pending') continue;
    const txMonth = (t.date || '').slice(0, 7);
    if (txMonth !== targetMonth) continue;

    // Determine account currency to convert to base currency
    const txAccount = accounts.find(a => a.id === (t.fromAccountId || t.toAccountId));
    const txCurrency = txAccount?.currency || baseCurrency;
    const { converted } = convertCurrency(t.amount, txCurrency, baseCurrency, rates);

    if (t.type === 'income') {
      totalIncomeMonth = round2(totalIncomeMonth + converted);
    } else if (t.type === 'expense') {
      totalExpenseMonth = round2(totalExpenseMonth + converted);
    } else if (['transfer', 'advance', 'repayment'].includes(t.type)) {
      totalTransfersMonth = round2(totalTransfersMonth + converted);
    }
  }

  // Repayment totals
  let totalToBeRepaid = 0;
  let totalAlreadyRepaid = 0;

  for (const o of obligations) {
    const srcAccount = accounts.find(a => a.id === o.sourceAccountId);
    const curr = srcAccount?.currency || baseCurrency;

    const { converted: remainingConv } = convertCurrency(o.remainingAmount, curr, baseCurrency, rates);
    const { converted: repaidConv } = convertCurrency(o.totalRepaid, curr, baseCurrency, rates);

    if (o.status !== 'fully_repaid') {
      totalToBeRepaid = round2(totalToBeRepaid + remainingConv);
    }
    totalAlreadyRepaid = round2(totalAlreadyRepaid + repaidConv);
  }

  const monthlySavings = round2(totalIncomeMonth - totalExpenseMonth);
  const savingsRate = totalIncomeMonth > 0 ? round2((monthlySavings / totalIncomeMonth) * 100) : 0;

  return {
    totalNetWorth,
    totalAcrossAccounts: totalNetWorth,
    totalIncomeMonth,
    totalExpenseMonth,
    totalTransfersMonth,
    totalToBeRepaid,
    totalAlreadyRepaid,
    availableMoney: totalNetWorth,
    monthlySavings,
    savingsRate,
    currency: baseCurrency,
    totalCashInHand,
    totalBankBalance,
  };
}
