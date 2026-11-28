import { NextResponse } from 'next/server';
import { executeTransaction } from '@/lib/db';
import { getScopedUserData, DEFAULT_USER_ID } from '@/lib/auth';
import { calculateAccountLedger, round2 } from '@/lib/ledger';
import { Transaction, Account } from '@/lib/types';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  try {
    const { user, scoped } = getScopedUserData(request);
    const baseCurrency = scoped.settings?.baseCurrency || 'INR';

    let cashAcc = scoped.accounts.find(a => a.type === 'cash');
    if (!cashAcc) {
      const now = new Date().toISOString();
      cashAcc = {
        id: `acc-cash-${user.id}`,
        userId: user.id,
        name: 'Cash In Hand',
        bankName: 'Physical Wallet',
        nickname: 'Cash In Hand',
        accountNumber: 'Physical Cash',
        type: 'cash',
        currency: 'INR',
        openingBalance: 0,
        currentBalance: 0,
        availableBalance: 0,
        status: 'active',
        color: '#16A34A',
        icon: 'Wallet',
        notes: 'Physical cash notes and coins in pocket / hostel room',
        createdAt: now,
        updatedAt: now,
      };
    }

    const ledger = calculateAccountLedger(
      cashAcc,
      scoped.transactions,
      scoped.repaymentObligations,
      baseCurrency,
      scoped.exchangeRates
    );

    const cashTransactions = scoped.transactions
      .filter(t => t.fromAccountId === cashAcc!.id || t.toAccountId === cashAcc!.id)
      .slice(0, 15);

    // Filter active bank accounts for ATM withdrawals
    const bankAccounts = scoped.accounts
      .filter(a => a.id !== cashAcc!.id && a.status === 'active')
      .map(acc => ({
        id: acc.id,
        name: acc.name,
        accountNumber: acc.accountNumber,
        currentBalance: acc.currentBalance,
      }));

    return NextResponse.json({
      success: true,
      data: {
        account: cashAcc,
        ledger,
        currentBalance: ledger.currentBalance,
        transactions: cashTransactions,
        bankAccounts,
        baseCurrency,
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
    const { action, targetBalance, amount, title, fromAccountId, categoryId, notes, denominations } = body;

    const result = executeTransaction(db => {
      const isUserAcc = (a: any) => a.userId === user.id || (!a.userId && user.id === DEFAULT_USER_ID);
      let cashAcc = db.accounts.find(a => isUserAcc(a) && a.type === 'cash');
      const now = new Date().toISOString();
      const today = now.slice(0, 10);

      if (!cashAcc) {
        cashAcc = {
          id: `acc-cash-${user.id}`,
          userId: user.id,
          name: 'Cash In Hand',
          bankName: 'Physical Wallet',
          nickname: 'Cash In Hand',
          accountNumber: 'Physical Cash',
          type: 'cash',
          currency: 'INR',
          openingBalance: 0,
          currentBalance: 0,
          availableBalance: 0,
          status: 'active',
          color: '#16A34A',
          icon: 'Wallet',
          notes: 'Physical cash in pocket and hostel room',
          createdAt: now,
          updatedAt: now,
        };
        db.accounts.push(cashAcc);
      }

      const userTxs = db.transactions.filter(t => t.userId === user.id || (!t.userId && user.id === DEFAULT_USER_ID));
      const userObligations = db.repaymentObligations.filter(o => o.userId === user.id || (!o.userId && user.id === DEFAULT_USER_ID));

      const ledger = calculateAccountLedger(
        cashAcc,
        userTxs,
        userObligations,
        'INR',
        db.exchangeRates
      );

      if (action === 'reconcile' || action === 'set_balance') {
        const target = round2(Number(targetBalance));
        if (isNaN(target) || target < 0) {
          throw new Error('Please provide a valid positive cash amount');
        }

        const diff = round2(target - ledger.currentBalance);

        // Store denomination breakdown string in notes if provided
        let denomNote = '';
        if (denominations && typeof denominations === 'object') {
          const parts: string[] = [];
          if (denominations[500]) parts.push(`₹500×${denominations[500]}`);
          if (denominations[200]) parts.push(`₹200×${denominations[200]}`);
          if (denominations[100]) parts.push(`₹100×${denominations[100]}`);
          if (denominations[50]) parts.push(`₹50×${denominations[50]}`);
          if (denominations[20]) parts.push(`₹20×${denominations[20]}`);
          if (denominations[10]) parts.push(`₹10×${denominations[10]}`);
          if (denominations.coins) parts.push(`Coins: ₹${denominations.coins}`);
          if (parts.length > 0) denomNote = ` [Count: ${parts.join(', ')}]`;
        }

        if (diff !== 0) {
          const tx: Transaction = {
            id: `tx-cash-adj-${Date.now()}`,
            userId: user.id,
            title: diff > 0 ? 'Cash In Hand Count (Surplus Adjustment)' : 'Cash In Hand Count (Adjustment / Outflow)',
            amount: Math.abs(diff),
            type: diff > 0 ? 'income' : 'expense',
            fromAccountId: diff < 0 ? cashAcc.id : null,
            toAccountId: diff > 0 ? cashAcc.id : null,
            categoryId: diff > 0 ? 'cat-inc-7' : 'cat-exp-11',
            categoryName: diff > 0 ? 'Cash Reconciliation' : 'Cash Adjustment',
            date: today,
            time: '12:00',
            paymentMethod: 'Cash',
            notes: (notes ? `${notes}.` : 'Physical wallet recount.') + denomNote,
            tags: ['cash', 'reconciliation'],
            status: 'completed',
            createdAt: now,
            updatedAt: now,
          };
          db.transactions.unshift(tx);
        }

        if (denomNote) {
          cashAcc.notes = `Physical cash in pocket / room.${denomNote}`;
        }
        cashAcc.updatedAt = now;

        db.notifications.unshift({
          id: `notif-cash-${Date.now()}`,
          userId: user.id,
          title: 'Cash In Hand Updated',
          message: `Your physical wallet cash balance was set to ₹${target.toLocaleString('en-IN')}.`,
          type: 'cash',
          read: false,
          createdAt: now,
        });

        return { newBalance: target, adjusted: diff };
      }

      if (action === 'atm_withdrawal') {
        const withdrawAmount = round2(Number(amount));
        if (!withdrawAmount || withdrawAmount <= 0) {
          throw new Error('Please enter a valid ATM withdrawal amount');
        }
        if (!fromAccountId) {
          throw new Error('Please select which bank account to withdraw from');
        }

        const bankAcc = db.accounts.find(a => isUserAcc(a) && a.id === fromAccountId);
        if (!bankAcc) throw new Error('Selected bank account not found');

        const tx: Transaction = {
          id: `tx-atm-${Date.now()}`,
          userId: user.id,
          title: `ATM Cash Withdrawal (${bankAcc.name})`,
          amount: withdrawAmount,
          type: 'transfer',
          fromAccountId: bankAcc.id,
          toAccountId: cashAcc.id,
          categoryId: 'cat-transfer',
          categoryName: 'ATM Withdrawal',
          date: today,
          time: '12:00',
          paymentMethod: 'Cash',
          notes: notes || `Withdrew ₹${withdrawAmount} from ${bankAcc.name} ATM into physical wallet`,
          tags: ['atm', 'cash', 'transfer'],
          status: 'completed',
          createdAt: now,
          updatedAt: now,
        };

        db.transactions.unshift(tx);

        db.notifications.unshift({
          id: `notif-atm-${Date.now()}`,
          userId: user.id,
          title: 'ATM Cash Withdrawal Recorded',
          message: `Withdrew ₹${withdrawAmount.toLocaleString('en-IN')} from ${bankAcc.name} into Cash in Hand.`,
          type: 'transfer',
          read: false,
          createdAt: now,
        });

        return { success: true, transaction: tx };
      }

      if (action === 'spend_cash') {
        const spendAmount = round2(Number(amount));
        if (!spendAmount || spendAmount <= 0) {
          throw new Error('Please enter a valid expense amount');
        }
        if (!title || !title.trim()) {
          throw new Error('Please enter an expense title');
        }

        const cat = db.categories.find(c => c.id === categoryId);

        const tx: Transaction = {
          id: `tx-cash-exp-${Date.now()}`,
          userId: user.id,
          title: title.trim(),
          amount: spendAmount,
          type: 'expense',
          fromAccountId: cashAcc.id,
          toAccountId: null,
          categoryId: categoryId || 'cat-exp-11',
          categoryName: cat?.name || 'Cash Expense',
          date: today,
          time: '12:00',
          paymentMethod: 'Cash',
          notes: notes || 'Paid with physical cash from wallet',
          tags: ['cash', 'expense'],
          status: 'completed',
          createdAt: now,
          updatedAt: now,
        };

        db.transactions.unshift(tx);

        return { success: true, transaction: tx };
      }

      throw new Error('Invalid cash action');
    });

    return NextResponse.json({ success: true, data: result });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
}
