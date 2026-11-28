import { NextResponse } from 'next/server';
import { readDatabase, executeTransaction } from '@/lib/db';
import { calculateAccountLedger, round2 } from '@/lib/ledger';
import { Account } from '@/lib/types';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const db = readDatabase();
    const baseCurrency = db.settings?.baseCurrency || 'INR';

    const accountSummaries = db.accounts.map(acc => 
      calculateAccountLedger(acc, db.transactions, db.repaymentObligations, baseCurrency, db.exchangeRates)
    );

    return NextResponse.json({
      success: true,
      data: accountSummaries,
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, bankName, nickname, accountNumber, phoneNumber, type, currency, openingBalance, color, icon, notes } = body;

    if (!name || !bankName) {
      return NextResponse.json({ success: false, error: 'Account name and bank name are required' }, { status: 400 });
    }

    const newAccount = executeTransaction<Account>(db => {
      const now = new Date().toISOString();
      const id = `acc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const opBal = round2(Number(openingBalance) || 0);

      const acc: Account = {
        id,
        name: name.trim(),
        bankName: bankName.trim(),
        nickname: nickname?.trim() || name.trim(),
        accountNumber: accountNumber?.trim() || undefined,
        phoneNumber: phoneNumber?.trim() || undefined,
        type: type || 'savings',
        currency: currency || 'INR',
        openingBalance: opBal,
        currentBalance: opBal,
        availableBalance: opBal,
        status: 'active',
        color: color || '#87A96B',
        icon: icon || 'Landmark',
        notes: notes || '',
        createdAt: now,
        updatedAt: now,
      };

      db.accounts.push(acc);
      return acc;
    });

    return NextResponse.json({ success: true, data: newAccount });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const { id, name, bankName, nickname, accountNumber, phoneNumber, type, currency, openingBalance, color, icon, notes, status } = body;

    if (!id) {
      return NextResponse.json({ success: false, error: 'Account ID is required' }, { status: 400 });
    }

    const updatedAccount = executeTransaction<Account>(db => {
      const acc = db.accounts.find(a => a.id === id);
      if (!acc) throw new Error('Account not found');

      if (name) acc.name = name.trim();
      if (bankName) acc.bankName = bankName.trim();
      if (nickname) acc.nickname = nickname.trim();
      if (accountNumber !== undefined) acc.accountNumber = accountNumber?.trim() || undefined;
      if (phoneNumber !== undefined) acc.phoneNumber = phoneNumber?.trim() || undefined;
      if (type) acc.type = type;
      if (currency) acc.currency = currency;
      if (openingBalance !== undefined) acc.openingBalance = round2(Number(openingBalance));
      if (color) acc.color = color;
      if (icon) acc.icon = icon;
      if (notes !== undefined) acc.notes = notes;
      if (status) acc.status = status;
      acc.updatedAt = new Date().toISOString();

      return acc;
    });

    return NextResponse.json({ success: true, data: updatedAccount });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ success: false, error: 'Account ID is required' }, { status: 400 });
    }

    executeTransaction(db => {
      const accIndex = db.accounts.findIndex(a => a.id === id);
      if (accIndex === -1) throw new Error('Account not found');

      // Check if transactions exist
      const hasTransactions = db.transactions.some(t => t.fromAccountId === id || t.toAccountId === id);
      const hasObligations = db.repaymentObligations.some(o => o.sourceAccountId === id || o.destinationAccountId === id);

      if (hasTransactions || hasObligations) {
        // Soft delete / archive to protect audit trail
        db.accounts[accIndex].status = 'archived';
        db.accounts[accIndex].updatedAt = new Date().toISOString();
      } else {
        db.accounts.splice(accIndex, 1);
      }
    });

    return NextResponse.json({ success: true, message: 'Account processed successfully' });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
