import { NextResponse } from 'next/server';
import { recordRepayment } from '@/lib/db';
import { getScopedUserData } from '@/lib/auth';
import { round2 } from '@/lib/ledger';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  try {
    const { scoped } = getScopedUserData(request);

    const populatedObligations = scoped.repaymentObligations.map(obl => {
      const sourceAccount = scoped.accounts.find(a => a.id === obl.sourceAccountId);
      const destAccount = scoped.accounts.find(a => a.id === obl.destinationAccountId);
      const linkedRepayments = scoped.repaymentRecords.filter(r => r.obligationId === obl.id);

      return {
        ...obl,
        sourceAccountName: sourceAccount?.name || 'Unknown Bank',
        destinationAccountName: destAccount?.name || 'Unknown Bank',
        currency: sourceAccount?.currency || 'INR',
        linkedRepayments,
        repaymentPercentage: obl.originalAmount > 0 
          ? round2((obl.totalRepaid / obl.originalAmount) * 100) 
          : 0,
      };
    });

    const totalBorrowed = round2(scoped.repaymentObligations.reduce((sum, o) => sum + o.originalAmount, 0));
    const totalRepaid = round2(scoped.repaymentObligations.reduce((sum, o) => sum + o.totalRepaid, 0));
    const totalOutstanding = round2(scoped.repaymentObligations.reduce((sum, o) => sum + o.remainingAmount, 0));
    const activeCount = scoped.repaymentObligations.filter(o => o.status !== 'fully_repaid').length;
    const fullyRepaidCount = scoped.repaymentObligations.filter(o => o.status === 'fully_repaid').length;

    return NextResponse.json({
      success: true,
      data: {
        obligations: populatedObligations,
        records: scoped.repaymentRecords,
        summary: {
          totalBorrowed,
          totalRepaid,
          totalOutstanding,
          activeCount,
          fullyRepaidCount,
        },
      },
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const { user } = getScopedUserData(request);
    const body = await request.json();
    const { obligationId, sourceAccountId, destinationAccountId, amount, date, time, notes } = body;

    if (!obligationId || !sourceAccountId || !destinationAccountId || !amount || !date) {
      return NextResponse.json({ 
        success: false, 
        error: 'Obligation ID, source account, destination account, amount, and date are required' 
      }, { status: 400 });
    }

    const result = recordRepayment({
      userId: user.id,
      obligationId,
      sourceAccountId,
      destinationAccountId,
      amount: Number(amount),
      date,
      time,
      notes,
    });

    return NextResponse.json({ success: true, data: result });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
