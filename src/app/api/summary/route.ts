import { NextResponse } from 'next/server';
import { readDatabase } from '@/lib/db';
import { calculateAccountLedger, calculateFinancialSummary } from '@/lib/ledger';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const month = searchParams.get('month') || undefined;

    const db = readDatabase();
    const baseCurrency = db.settings?.baseCurrency || 'INR';

    const accountSummaries = db.accounts.map(acc => 
      calculateAccountLedger(acc, db.transactions, db.repaymentObligations, baseCurrency, db.exchangeRates)
    );

    const summary = calculateFinancialSummary(
      db.accounts,
      db.transactions,
      db.repaymentObligations,
      baseCurrency,
      db.exchangeRates,
      month
    );

    const recentTransactions = db.transactions.slice(0, 10);
    const activeObligations = db.repaymentObligations.filter(o => o.status !== 'fully_repaid');

    return NextResponse.json({
      success: true,
      data: {
        summary,
        accounts: accountSummaries,
        exchangeRates: db.exchangeRates,
        baseCurrency,
        recentTransactions,
        activeObligations,
        categories: db.categories,
        settings: db.settings,
      },
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to fetch financial summary' },
      { status: 500 }
    );
  }
}
