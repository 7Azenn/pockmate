import { NextResponse } from 'next/server';
import { executeTransaction } from '@/lib/db';
import { getScopedUserData, DEFAULT_USER_ID } from '@/lib/auth';
import { round2 } from '@/lib/ledger';
import { Transaction } from '@/lib/types';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  try {
    const { user, scoped } = getScopedUserData(request);
    const body = await request.json();
    const { action, rawRows, mapping, rowsToImport } = body;
    // action: 'preview' or 'commit'

    if (action === 'preview') {
      if (!Array.isArray(rawRows) || !mapping) {
        return NextResponse.json({ success: false, error: 'Raw rows and mapping are required' }, { status: 400 });
      }

      const parsedPreview = rawRows.slice(0, 100).map((row, index) => {
        const title = row[mapping.title] || 'Untitled Transaction';
        const amount = round2(Math.abs(parseFloat(String(row[mapping.amount] || '0').replace(/[^0-9.-]/g, '')) || 0));
        const date = row[mapping.date] || new Date().toISOString().slice(0, 10);
        let rawType = (row[mapping.type] || 'expense').toLowerCase();
        let type: 'income' | 'expense' | 'transfer' = 'expense';
        if (rawType.includes('cr') || rawType.includes('income') || rawType.includes('deposit')) type = 'income';
        else if (rawType.includes('transfer')) type = 'transfer';

        const accountName = row[mapping.account] || '';
        const matchedAccount = scoped.accounts.find(a => 
          a.name.toLowerCase().includes(accountName.toLowerCase()) || 
          accountName.toLowerCase().includes(a.bankName.toLowerCase())
        );

        // Duplicate detection: match existing scoped transaction with same date, title, amount
        const isDuplicate = scoped.transactions.some(t => 
          t.date === date && 
          Math.abs(t.amount - amount) < 0.01 && 
          t.title.toLowerCase() === title.toLowerCase()
        );

        return {
          rowNumber: index + 1,
          title,
          amount,
          date,
          type,
          matchedAccountId: matchedAccount?.id || scoped.accounts[0]?.id,
          matchedAccountName: matchedAccount?.name || scoped.accounts[0]?.name,
          categoryName: row[mapping.category] || 'General',
          isDuplicate,
        };
      });

      return NextResponse.json({
        success: true,
        preview: parsedPreview,
        duplicateCount: parsedPreview.filter(p => p.isDuplicate).length,
        totalRows: parsedPreview.length,
      });
    }

    if (action === 'commit') {
      if (!Array.isArray(rowsToImport) || rowsToImport.length === 0) {
        return NextResponse.json({ success: false, error: 'No rows to import' }, { status: 400 });
      }

      const imported = executeTransaction<number>(db => {
        let count = 0;
        const now = new Date().toISOString();
        const userTransactions = db.transactions.filter(t => t.userId === user.id || (!t.userId && user.id === DEFAULT_USER_ID));

        for (const item of rowsToImport) {
          // Double check duplicate prevention
          const isDuplicate = userTransactions.some(t => 
            t.date === item.date && 
            Math.abs(t.amount - item.amount) < 0.01 && 
            t.title.toLowerCase() === item.title.toLowerCase()
          );

          if (isDuplicate && !item.forceImport) continue;

          const tx: Transaction = {
            id: `tx-imp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            userId: user.id,
            title: item.title,
            amount: round2(item.amount),
            type: item.type || 'expense',
            fromAccountId: item.type === 'expense' ? item.matchedAccountId : null,
            toAccountId: item.type === 'income' ? item.matchedAccountId : null,
            categoryId: 'cat-custom',
            categoryName: item.categoryName || 'Imported',
            date: item.date,
            time: '12:00',
            paymentMethod: 'Other',
            notes: 'Imported via CSV statement',
            tags: ['imported'],
            status: 'completed',
            createdAt: now,
            updatedAt: now,
          };

          db.transactions.unshift(tx);
          count++;
        }

        db.notifications.unshift({
          id: `notif-${Date.now()}`,
          userId: user.id,
          title: 'CSV Import Completed',
          message: `Successfully imported ${count} transactions without duplicates.`,
          type: 'summary',
          read: false,
          createdAt: now,
        });

        return count;
      });

      return NextResponse.json({ success: true, importedCount: imported });
    }

    return NextResponse.json({ success: false, error: 'Invalid action' }, { status: 400 });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: 'Import failed: ' + (error?.message || 'Server error') }, { status: 500 });
  }
}
