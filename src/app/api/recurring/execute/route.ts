import { NextResponse } from 'next/server';
import { executeTransaction } from '@/lib/db';
import { round2 } from '@/lib/ledger';
import { Transaction } from '@/lib/types';

export const dynamic = 'force-dynamic';

function getNextDate(currentDateStr: string, frequency: 'daily' | 'weekly' | 'monthly' | 'yearly'): string {
  const d = new Date(currentDateStr);
  if (frequency === 'daily') {
    d.setDate(d.getDate() + 1);
  } else if (frequency === 'weekly') {
    d.setDate(d.getDate() + 7);
  } else if (frequency === 'monthly') {
    d.setMonth(d.getMonth() + 1);
  } else if (frequency === 'yearly') {
    d.setFullYear(d.getFullYear() + 1);
  }
  return d.toISOString().slice(0, 10);
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { id, customDate } = body;

    if (!id) return NextResponse.json({ success: false, error: 'Recurring item ID required' }, { status: 400 });

    const result = executeTransaction<{ transaction: Transaction; nextOccurrence: string }>(db => {
      const rec = db.recurringTransactions.find(r => r.id === id);
      if (!rec) throw new Error('Recurring rule not found');

      const now = new Date().toISOString();
      const executionDate = customDate || rec.nextOccurrence || now.slice(0, 10);

      const tx: Transaction = {
        id: `tx-rec-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        userId: rec.userId || 'usr-azenn',
        title: rec.title,
        amount: round2(rec.amount),
        type: rec.type,
        fromAccountId: rec.fromAccountId,
        toAccountId: rec.toAccountId,
        categoryId: rec.categoryId,
        categoryName: rec.categoryName,
        date: executionDate,
        time: '10:00',
        paymentMethod: 'Net Banking',
        notes: `Recurring transaction occurrence: ${rec.notes || ''}`.trim(),
        tags: ['recurring', rec.frequency],
        status: 'completed',
        createdAt: now,
        updatedAt: now,
      };

      db.transactions.unshift(tx);

      // Advance next occurrence
      rec.lastExecuted = now;
      rec.nextOccurrence = getNextDate(executionDate, rec.frequency);

      // Add notification
      db.notifications.unshift({
        id: `notif-${Date.now()}`,
        userId: rec.userId || 'usr-azenn',
        title: 'Recurring Transaction Recorded',
        message: `${rec.title} of ${rec.amount} was recorded successfully. Next due on ${rec.nextOccurrence}`,
        type: 'recurring',
        read: false,
        createdAt: now,
      });

      return { transaction: tx, nextOccurrence: rec.nextOccurrence };
    });

    return NextResponse.json({ success: true, data: result });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
