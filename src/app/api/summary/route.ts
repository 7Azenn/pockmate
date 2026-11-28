import { NextResponse } from 'next/server';
import { getScopedUserData } from '@/lib/auth';
import { calculateAccountLedger, calculateFinancialSummary } from '@/lib/ledger';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const month = searchParams.get('month') || undefined;

    const { user, scoped } = getScopedUserData(request);
    const baseCurrency = scoped.settings?.baseCurrency || 'INR';

    const accountSummaries = scoped.accounts.map(acc => 
      calculateAccountLedger(acc, scoped.transactions, scoped.repaymentObligations, baseCurrency, scoped.exchangeRates)
    );

    const summary = calculateFinancialSummary(
      scoped.accounts,
      scoped.transactions,
      scoped.repaymentObligations,
      baseCurrency,
      scoped.exchangeRates,
      month
    );

    const recentTransactions = scoped.transactions.slice(0, 10);
    const activeObligations = scoped.repaymentObligations.filter(o => o.status !== 'fully_repaid');

    return NextResponse.json({
      success: true,
      data: {
        user: {
          id: user.id,
          email: user.email,
          username: user.username,
          fullName: user.fullName,
          avatar: user.avatar,
        },
        summary,
        accounts: accountSummaries,
        exchangeRates: scoped.exchangeRates,
        baseCurrency,
        recentTransactions,
        activeObligations,
        categories: scoped.categories,
        settings: scoped.settings,
      },
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to fetch financial summary' },
      { status: 500 }
    );
  }
}
