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
    const body = await request.json().catch(() => ({}));
    const { autoOnly = true, targetIds } = body;

    const result = executeTransaction<{ count: number; transactions: Transaction[]; totalAmount: number }>(db => {
      const now = new Date().toISOString();
      const today = now.slice(0, 10);
      const executed: Transaction[] = [];
      let totalAmount = 0;

      const candidates = db.recurringTransactions.filter(r => {
        if (r.status !== 'active') return false;
        if (targetIds && Array.isArray(targetIds)) {
          return targetIds.includes(r.id);
        }
        if (autoOnly) {
          return r.autoConfirm === true;
        }
        return true;
      });

      for (const rec of candidates) {
        const executionDate = rec.nextOccurrence || today;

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
          time: '09:00',
          paymentMethod: 'UPI',
          notes: `Auto-Pay Mandate executed: ${rec.notes || ''}`.trim(),
          tags: ['auto-pay', 'recurring', rec.frequency],
          status: 'completed',
          createdAt: now,
          updatedAt: now,
        };

        db.transactions.unshift(tx);
        totalAmount += rec.amount;

        // Advance next occurrence
        rec.lastExecuted = now;
        rec.nextOccurrence = getNextDate(executionDate, rec.frequency);

        executed.push(tx);

        db.notifications.unshift({
          id: `notif-${Date.now()}-${rec.id}`,
          userId: rec.userId || 'usr-azenn',
          title: `Auto-Pay Mandate Executed: ${rec.title}`,
          message: `₹${rec.amount} was auto-debited for ${rec.title}. Next scheduled cycle: ${rec.nextOccurrence}`,
          type: 'recurring',
          read: false,
          createdAt: now,
        });
      }

      return {
        count: executed.length,
        transactions: executed,
        totalAmount: round2(totalAmount),
      };
    });

    return NextResponse.json({ success: true, data: result });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
