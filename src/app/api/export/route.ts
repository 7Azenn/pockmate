import { NextResponse } from 'next/server';
import { readDatabase, executeTransaction } from '@/lib/db';
import { DatabaseSchema } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const format = searchParams.get('format') || 'json';

    const db = readDatabase();

    if (format === 'json') {
      return new NextResponse(JSON.stringify(db, null, 2), {
        headers: {
          'Content-Type': 'application/json',
          'Content-Disposition': `attachment; filename="vault-backup-${new Date().toISOString().slice(0, 10)}.json"`,
        },
      });
    }

    if (format === 'csv') {
      // Generate CSV of transactions
      const headers = ['ID', 'Date', 'Time', 'Title', 'Type', 'Amount', 'Currency', 'From Account', 'To Account', 'Category', 'Payment Method', 'Notes', 'Reference'];
      const rows = db.transactions.map(t => {
        const fromAcc = db.accounts.find(a => a.id === t.fromAccountId)?.name || '';
        const toAcc = db.accounts.find(a => a.id === t.toAccountId)?.name || '';
        const curr = (db.accounts.find(a => a.id === (t.fromAccountId || t.toAccountId)))?.currency || 'INR';

        return [
          t.id,
          t.date,
          t.time,
          `"${(t.title || '').replace(/"/g, '""')}"`,
          t.type,
          t.amount,
          curr,
          `"${fromAcc}"`,
          `"${toAcc}"`,
          `"${t.categoryName || ''}"`,
          t.paymentMethod,
          `"${(t.notes || '').replace(/"/g, '""')}"`,
          t.referenceId || '',
        ].join(',');
      });

      const csvContent = [headers.join(','), ...rows].join('\n');

      return new NextResponse(csvContent, {
        headers: {
          'Content-Type': 'text/csv',
          'Content-Disposition': `attachment; filename="vault-transactions-${new Date().toISOString().slice(0, 10)}.csv"`,
        },
      });
    }

    return NextResponse.json({ success: false, error: 'Unsupported format' }, { status: 400 });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { restoreData } = body;

    if (!restoreData || !Array.isArray(restoreData.accounts) || !Array.isArray(restoreData.transactions)) {
      return NextResponse.json({ success: false, error: 'Invalid backup file structure' }, { status: 400 });
    }

    executeTransaction(db => {
      db.accounts = restoreData.accounts;
      db.transactions = restoreData.transactions;
      db.repaymentObligations = restoreData.repaymentObligations || [];
      db.repaymentRecords = restoreData.repaymentRecords || [];
      db.categories = restoreData.categories || db.categories;
      db.budgets = restoreData.budgets || [];
      db.recurringTransactions = restoreData.recurringTransactions || [];
      db.exchangeRates = restoreData.exchangeRates || db.exchangeRates;
      db.settings = restoreData.settings || db.settings;
      db.notifications = restoreData.notifications || [];
    });

    return NextResponse.json({ success: true, message: 'Database restored successfully' });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
