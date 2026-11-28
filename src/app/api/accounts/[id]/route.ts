import { NextResponse } from 'next/server';
import { readDatabase } from '@/lib/db';
import { calculateAccountLedger, round2 } from '@/lib/ledger';

export const dynamic = 'force-dynamic';

export async function GET(request: Request, { params }: { params: { id: string } }) {
  try {
    const { id } = params;
    const db = readDatabase();
    const baseCurrency = db.settings?.baseCurrency || 'INR';

    const account = db.accounts.find(a => a.id === id);
    if (!account) {
      return NextResponse.json({ success: false, error: 'Account not found' }, { status: 404 });
    }

    const ledger = calculateAccountLedger(account, db.transactions, db.repaymentObligations, baseCurrency, db.exchangeRates);

    // Filter transactions involving this account
    const accountTransactions = db.transactions.filter(
      t => t.fromAccountId === id || t.toAccountId === id
    );

    // Filter obligations involving this account
    const owedToAccount = db.repaymentObligations.filter(o => o.sourceAccountId === id);
    const owedByAccount = db.repaymentObligations.filter(o => o.destinationAccountId === id);

    // Generate monthly activity summary for this account
    const monthlyMap: Record<string, { month: string; income: number; expenses: number; transfersIn: number; transfersOut: number }> = {};

    for (const t of accountTransactions) {
      if (t.status === 'pending') continue;
      const month = (t.date || '').slice(0, 7);
      if (!month) continue;

      if (!monthlyMap[month]) {
        monthlyMap[month] = { month, income: 0, expenses: 0, transfersIn: 0, transfersOut: 0 };
      }

      const amt = round2(t.amount);
      if (t.type === 'income' && t.toAccountId === id) {
        monthlyMap[month].income = round2(monthlyMap[month].income + amt);
      } else if (t.type === 'expense' && t.fromAccountId === id) {
        monthlyMap[month].expenses = round2(monthlyMap[month].expenses + amt);
      } else if (['transfer', 'advance', 'repayment'].includes(t.type)) {
        if (t.toAccountId === id) {
          monthlyMap[month].transfersIn = round2(monthlyMap[month].transfersIn + amt);
        }
        if (t.fromAccountId === id) {
          monthlyMap[month].transfersOut = round2(monthlyMap[month].transfersOut + amt);
        }
      }
    }

    const monthlyActivity = Object.values(monthlyMap).sort((a, b) => a.month.localeCompare(b.month));

    return NextResponse.json({
      success: true,
      data: {
        account,
        ledger,
        transactions: accountTransactions,
        obligations: {
          owedToAccount,
          owedByAccount,
        },
        monthlyActivity,
        exchangeRates: db.exchangeRates,
        baseCurrency,
      },
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
