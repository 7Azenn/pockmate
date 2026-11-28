import { NextResponse } from 'next/server';
import { executeTransaction } from '@/lib/db';
import { getScopedUserData, DEFAULT_USER_ID } from '@/lib/auth';
import { round2 } from '@/lib/ledger';
import { Transaction } from '@/lib/types';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search')?.toLowerCase() || '';
    const type = searchParams.get('type') || '';
    const accountId = searchParams.get('accountId') || '';
    const categoryId = searchParams.get('categoryId') || '';
    const startDate = searchParams.get('startDate') || '';
    const endDate = searchParams.get('endDate') || '';
    const sortBy = searchParams.get('sortBy') || 'date_desc';

    const { scoped } = getScopedUserData(request);
    let txs = [...scoped.transactions];

    if (search) {
      txs = txs.filter(t => 
        t.title.toLowerCase().includes(search) || 
        t.categoryName.toLowerCase().includes(search) ||
        (t.notes && t.notes.toLowerCase().includes(search)) ||
        (t.referenceId && t.referenceId.toLowerCase().includes(search)) ||
        (t.tags && t.tags.some((tag: string) => tag.toLowerCase().includes(search)))
      );
    }

    if (type) {
      txs = txs.filter(t => t.type === type);
    }

    if (accountId) {
      txs = txs.filter(t => t.fromAccountId === accountId || t.toAccountId === accountId);
    }

    if (categoryId) {
      txs = txs.filter(t => t.categoryId === categoryId);
    }

    if (startDate) {
      txs = txs.filter(t => t.date >= startDate);
    }

    if (endDate) {
      txs = txs.filter(t => t.date <= endDate);
    }

    // Sort
    txs.sort((a, b) => {
      if (sortBy === 'date_asc') {
        return `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`);
      }
      if (sortBy === 'amount_desc') {
        return b.amount - a.amount;
      }
      if (sortBy === 'amount_asc') {
        return a.amount - b.amount;
      }
      // default: date_desc
      return `${b.date} ${b.time}`.localeCompare(`${a.date} ${a.time}`);
    });

    return NextResponse.json({
      success: true,
      data: txs,
      totalCount: txs.length,
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const { user } = getScopedUserData(request);
    const body = await request.json();
    const {
      title,
      amount,
      type,
      fromAccountId,
      toAccountId,
      categoryId,
      categoryName,
      date,
      time,
      paymentMethod,
      notes,
      tags,
      referenceId,
    } = body;

    if (!title || !amount || !type || !date) {
      return NextResponse.json({ success: false, error: 'Title, amount, type, and date are required' }, { status: 400 });
    }

    const amt = round2(Number(amount));
    if (amt <= 0) {
      return NextResponse.json({ success: false, error: 'Amount must be greater than zero' }, { status: 400 });
    }

    const transaction = executeTransaction<Transaction>(db => {
      let resolvedFromAccountId = fromAccountId || null;
      let resolvedToAccountId = toAccountId || null;

      const isUserAccount = (a: any) => a.userId === user.id || (!a.userId && user.id === DEFAULT_USER_ID);

      // Validate accounts based on type
      if (type === 'income') {
        if (!resolvedToAccountId) {
          const defaultAcc = db.accounts.find(a => isUserAccount(a) && a.status === 'active');
          if (defaultAcc) resolvedToAccountId = defaultAcc.id;
        }
        if (!resolvedToAccountId) throw new Error('Receiving account is required for income');
        const acc = db.accounts.find(a => a.id === resolvedToAccountId);
        if (!acc) throw new Error('Receiving account not found');
      } else if (type === 'expense') {
        if (!resolvedFromAccountId) {
          const defaultAcc = db.accounts.find(a => isUserAccount(a) && a.status === 'active');
          if (defaultAcc) resolvedFromAccountId = defaultAcc.id;
        }
        if (!resolvedFromAccountId) throw new Error('Source account is required for expense');
        const acc = db.accounts.find(a => a.id === resolvedFromAccountId);
        if (!acc) throw new Error('Source account not found');
      }

      // Find or create category
      let catName = categoryName;
      if (categoryId) {
        const cat = db.categories.find(c => c.id === categoryId);
        if (cat) catName = cat.name;
      }

      const now = new Date().toISOString();
      const tx: Transaction = {
        id: `tx-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        userId: user.id,
        title: title.trim(),
        amount: amt,
        type,
        fromAccountId: resolvedFromAccountId,
        toAccountId: resolvedToAccountId,
        categoryId: categoryId || 'cat-custom',
        categoryName: catName || 'General',
        date,
        time: time || '12:00',
        paymentMethod: paymentMethod || 'UPI',
        notes: notes || '',
        tags: Array.isArray(tags) ? tags : [],
        referenceId: referenceId || '',
        status: 'completed',
        createdAt: now,
        updatedAt: now,
      };

      db.transactions.unshift(tx);
      return tx;
    });

    return NextResponse.json({ success: true, data: transaction });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const { id, title, amount, date, time, paymentMethod, categoryId, categoryName, notes, tags, referenceId } = body;

    if (!id) {
      return NextResponse.json({ success: false, error: 'Transaction ID is required' }, { status: 400 });
    }

    const updated = executeTransaction<Transaction>(db => {
      const tx = db.transactions.find(t => t.id === id);
      if (!tx) throw new Error('Transaction not found');

      if (title) tx.title = title.trim();
      if (amount !== undefined) {
        const amt = round2(Number(amount));
        if (amt <= 0) throw new Error('Amount must be greater than zero');
        tx.amount = amt;
      }
      if (date) tx.date = date;
      if (time) tx.time = time;
      if (paymentMethod) tx.paymentMethod = paymentMethod;
      if (categoryId) tx.categoryId = categoryId;
      if (categoryName) tx.categoryName = categoryName;
      if (notes !== undefined) tx.notes = notes;
      if (tags) tx.tags = tags;
      if (referenceId !== undefined) tx.referenceId = referenceId;
      tx.updatedAt = new Date().toISOString();

      return tx;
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

    if (!id) {
      return NextResponse.json({ success: false, error: 'Transaction ID is required' }, { status: 400 });
    }

    executeTransaction(db => {
      const index = db.transactions.findIndex(t => t.id === id);
      if (index === -1) throw new Error('Transaction not found');

      const tx = db.transactions[index];

      // If linked to an obligation or repayment, clean up links
      if (tx.obligationId) {
        if (tx.type === 'advance') {
          // Remove the linked obligation
          const oblIdx = db.repaymentObligations.findIndex(o => o.id === tx.obligationId);
          if (oblIdx !== -1) db.repaymentObligations.splice(oblIdx, 1);
        } else if (tx.type === 'repayment') {
          // Revert repayment amount on obligation
          const obl = db.repaymentObligations.find(o => o.id === tx.obligationId);
          if (obl) {
            obl.totalRepaid = round2(Math.max(0, obl.totalRepaid - tx.amount));
            obl.remainingAmount = round2(obl.originalAmount - obl.totalRepaid);
            obl.status = obl.totalRepaid === 0 ? 'pending' : 'partially_repaid';
          }
          const recIdx = db.repaymentRecords.findIndex(r => r.repaymentTransactionId === tx.id);
          if (recIdx !== -1) db.repaymentRecords.splice(recIdx, 1);
        }
      }

      db.transactions.splice(index, 1);
    });

    return NextResponse.json({ success: true, message: 'Transaction deleted successfully' });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
