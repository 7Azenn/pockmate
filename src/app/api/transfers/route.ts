import { NextResponse } from 'next/server';
import { recordTransfer } from '@/lib/db';
import { getScopedUserData } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  try {
    const { scoped } = getScopedUserData(request);
    const transfers = scoped.transactions.filter(t => t.type === 'transfer' || t.type === 'advance');
    return NextResponse.json({ success: true, data: transfers });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const { user } = getScopedUserData(request);
    const body = await request.json();
    const { title, amount, fromAccountId, toAccountId, date, time, paymentMethod, notes, isRepayable } = body;

    if (!amount || !fromAccountId || !toAccountId || !date) {
      return NextResponse.json({ 
        success: false, 
        error: 'Amount, from account, to account, and date are required' 
      }, { status: 400 });
    }

    if (fromAccountId === toAccountId) {
      return NextResponse.json({ 
        success: false, 
        error: 'Source and destination accounts must be different' 
      }, { status: 400 });
    }

    const result = recordTransfer({
      userId: user.id,
      title,
      amount: Number(amount),
      fromAccountId,
      toAccountId,
      date,
      time,
      paymentMethod,
      notes,
      isRepayable: !!isRepayable,
    });

    return NextResponse.json({ success: true, data: result });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
