import { NextResponse } from 'next/server';
import { executeTransaction } from '@/lib/db';
import { getScopedUserData } from '@/lib/auth';
import { round2 } from '@/lib/ledger';
import { RecurringTransaction } from '@/lib/types';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  try {
    const { scoped } = getScopedUserData(request);
    return NextResponse.json({ success: true, data: scoped.recurringTransactions });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const { user } = getScopedUserData(request);
    const body = await request.json();
    const { title, amount, type, fromAccountId, toAccountId, categoryId, categoryName, frequency, startDate, autoConfirm, notes } = body;

    if (!title || !amount || !frequency || !startDate) {
      return NextResponse.json({ success: false, error: 'Title, amount, frequency, and start date are required' }, { status: 400 });
    }

    const created = executeTransaction<RecurringTransaction>(db => {
      const now = new Date().toISOString();
      const rec: RecurringTransaction = {
        id: `rec-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        userId: user.id,
        title: title.trim(),
        amount: round2(Number(amount)),
        type: type || 'expense',
        fromAccountId: fromAccountId || null,
        toAccountId: toAccountId || null,
        categoryId: categoryId || 'cat-custom',
        categoryName: categoryName || 'Recurring Item',
        frequency,
        startDate,
        nextOccurrence: startDate,
        status: 'active',
        autoConfirm: !!autoConfirm,
        notes: notes || '',
        createdAt: now,
      };

      db.recurringTransactions.unshift(rec);
      return rec;
    });

    return NextResponse.json({ success: true, data: created });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const { id, status, title, amount, frequency, autoConfirm } = body;

    if (!id) return NextResponse.json({ success: false, error: 'ID required' }, { status: 400 });

    const updated = executeTransaction(db => {
      const rec = db.recurringTransactions.find(r => r.id === id);
      if (!rec) throw new Error('Recurring transaction not found');

      if (status) rec.status = status;
      if (title) rec.title = title;
      if (amount) rec.amount = round2(Number(amount));
      if (frequency) rec.frequency = frequency;
      if (typeof autoConfirm === 'boolean') rec.autoConfirm = autoConfirm;

      return rec;
    });

    return NextResponse.json({ success: true, data: updated });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ success: false, error: 'ID required' }, { status: 400 });

    executeTransaction(db => {
      const idx = db.recurringTransactions.findIndex(r => r.id === id);
      if (idx !== -1) db.recurringTransactions.splice(idx, 1);
    });

    return NextResponse.json({ success: true, message: 'Deleted' });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
