import { NextResponse } from 'next/server';
import { getScopedUserData } from '@/lib/auth';
import { calculateAccountLedger, convertCurrency, round2 } from '@/lib/ledger';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const range = searchParams.get('range') || 'last6m'; // 'thisMonth', 'lastMonth', 'last3m', 'last6m', 'thisYear', 'all'

    const { scoped } = getScopedUserData(request);
    const baseCurrency = scoped.settings?.baseCurrency || 'INR';
    const rates = scoped.exchangeRates;

    // Determine date cutoff
    const now = new Date();
    let startDate = '';

    if (range === 'thisMonth') {
      startDate = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-01`;
    } else if (range === 'lastMonth') {
      const prev = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      startDate = `${prev.getFullYear()}-${String(prev.getMonth() + 1).padStart(2, '0')}-01`;
    } else if (range === 'last3m') {
      const prev = new Date(now.getFullYear(), now.getMonth() - 2, 1);
      startDate = `${prev.getFullYear()}-${String(prev.getMonth() + 1).padStart(2, '0')}-01`;
    } else if (range === 'last6m') {
      const prev = new Date(now.getFullYear(), now.getMonth() - 5, 1);
      startDate = `${prev.getFullYear()}-${String(prev.getMonth() + 1).padStart(2, '0')}-01`;
    } else if (range === 'thisYear') {
      startDate = `${now.getFullYear()}-01-01`;
    }

    const filteredTransactions = scoped.transactions.filter(t => {
      if (t.status === 'pending') return false;
      if (startDate && t.date < startDate) return false;
      return true;
    });

    // 1. Monthly income vs expenditure & savings
    const monthlyDataMap: Record<string, { month: string; income: number; expenses: number; transfers: number; savings: number }> = {};
    for (const t of filteredTransactions) {
      const m = t.date.slice(0, 7);
      if (!monthlyDataMap[m]) {
        monthlyDataMap[m] = { month: m, income: 0, expenses: 0, transfers: 0, savings: 0 };
      }

      const acc = scoped.accounts.find(a => a.id === (t.fromAccountId || t.toAccountId));
      const curr = acc?.currency || baseCurrency;
      const { converted } = convertCurrency(t.amount, curr, baseCurrency, rates);

      if (t.type === 'income') {
        monthlyDataMap[m].income = round2(monthlyDataMap[m].income + converted);
      } else if (t.type === 'expense') {
        monthlyDataMap[m].expenses = round2(monthlyDataMap[m].expenses + converted);
      } else if (['transfer', 'advance', 'repayment'].includes(t.type)) {
        monthlyDataMap[m].transfers = round2(monthlyDataMap[m].transfers + converted);
      }
    }

    const monthlyTrends = Object.values(monthlyDataMap)
      .sort((a, b) => a.month.localeCompare(b.month))
      .map(item => ({
        ...item,
        savings: round2(item.income - item.expenses),
        savingsRate: item.income > 0 ? round2(((item.income - item.expenses) / item.income) * 100) : 0,
      }));

    // 2. Spending by category
    const categorySpendingMap: Record<string, { name: string; amount: number; color: string; count: number }> = {};
    for (const t of filteredTransactions) {
      if (t.type !== 'expense') continue;

      const acc = scoped.accounts.find(a => a.id === t.fromAccountId);
      const curr = acc?.currency || baseCurrency;
      const { converted } = convertCurrency(t.amount, curr, baseCurrency, rates);

      const catName = t.categoryName || 'Other';
      const cat = scoped.categories.find(c => c.id === t.categoryId);
      const color = cat?.color || '#D5851F';

      if (!categorySpendingMap[catName]) {
        categorySpendingMap[catName] = { name: catName, amount: 0, color, count: 0 };
      }
      categorySpendingMap[catName].amount = round2(categorySpendingMap[catName].amount + converted);
      categorySpendingMap[catName].count += 1;
    }

    const spendingByCategory = Object.values(categorySpendingMap).sort((a, b) => b.amount - a.amount);

    // 3. Income by category
    const categoryIncomeMap: Record<string, { name: string; amount: number; color: string; count: number }> = {};
    for (const t of filteredTransactions) {
      if (t.type !== 'income') continue;

      const acc = scoped.accounts.find(a => a.id === t.toAccountId);
      const curr = acc?.currency || baseCurrency;
      const { converted } = convertCurrency(t.amount, curr, baseCurrency, rates);

      const catName = t.categoryName || 'Other';
      const cat = scoped.categories.find(c => c.id === t.categoryId);
      const color = cat?.color || '#87A96B';

      if (!categoryIncomeMap[catName]) {
        categoryIncomeMap[catName] = { name: catName, amount: 0, color, count: 0 };
      }
      categoryIncomeMap[catName].amount = round2(categoryIncomeMap[catName].amount + converted);
      categoryIncomeMap[catName].count += 1;
    }

    const incomeByCategory = Object.values(categoryIncomeMap).sort((a, b) => b.amount - a.amount);

    // 4. Account balance distribution
    const accountDistribution = scoped.accounts.map(acc => {
      const ledger = calculateAccountLedger(acc, scoped.transactions, scoped.repaymentObligations, baseCurrency, rates);
      return {
        id: acc.id,
        name: acc.name,
        bankName: acc.bankName,
        currency: acc.currency,
        rawBalance: ledger.currentBalance,
        convertedBalance: ledger.convertedBalance,
        color: acc.color,
      };
    });

    // 5. Inter-bank transfer flows
    const transferFlows: Array<{ from: string; to: string; amount: number; count: number }> = [];
    const flowMap: Record<string, { from: string; to: string; amount: number; count: number }> = {};

    for (const t of filteredTransactions) {
      if (!['transfer', 'advance', 'repayment'].includes(t.type) || !t.fromAccountId || !t.toAccountId) continue;
      const fromAcc = scoped.accounts.find(a => a.id === t.fromAccountId)?.name || 'Unknown';
      const toAcc = scoped.accounts.find(a => a.id === t.toAccountId)?.name || 'Unknown';
      const key = `${fromAcc}->${toAcc}`;

      const { converted } = convertCurrency(t.amount, 'INR', baseCurrency, rates);
      if (!flowMap[key]) {
        flowMap[key] = { from: fromAcc, to: toAcc, amount: 0, count: 0 };
      }
      flowMap[key].amount = round2(flowMap[key].amount + converted);
      flowMap[key].count += 1;
    }

    // 6. Financial Health Metrics
    const totalAssets = accountDistribution.reduce((sum, a) => sum + Math.max(0, a.convertedBalance), 0);
    const totalLiabilities = scoped.repaymentObligations
      .filter(o => o.status !== 'fully_repaid')
      .reduce((sum, o) => {
        const acc = scoped.accounts.find(a => a.id === o.sourceAccountId);
        const { converted } = convertCurrency(o.remainingAmount, acc?.currency || baseCurrency, baseCurrency, rates);
        return sum + converted;
      }, 0);

    const netWorth = round2(totalAssets - totalLiabilities);
    const monthlyExpenseAvg = monthlyTrends.length > 0 
      ? round2(monthlyTrends.reduce((s, m) => s + m.expenses, 0) / monthlyTrends.length) 
      : 1;
    const emergencyFundMonths = monthlyExpenseAvg > 0 ? round2(totalAssets / monthlyExpenseAvg) : 0;

    return NextResponse.json({
      success: true,
      data: {
        monthlyTrends,
        spendingByCategory,
        incomeByCategory,
        accountDistribution,
        transferFlows: Object.values(flowMap),
        financialHealth: {
          totalAssets: round2(totalAssets),
          totalLiabilities: round2(totalLiabilities),
          netWorth,
          emergencyFundMonths,
          debtToAssetRatio: totalAssets > 0 ? round2((totalLiabilities / totalAssets) * 100) : 0,
        },
      },
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
