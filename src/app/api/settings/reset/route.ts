import { NextResponse } from 'next/server';
import { executeTransaction, getInitialData } from '@/lib/db';
import { getScopedUserData, DEFAULT_USER_ID } from '@/lib/auth';
import { Transaction, RepaymentObligation, RepaymentRecord } from '@/lib/types';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  try {
    const { user } = getScopedUserData(request);
    const body = await request.json().catch(() => ({}));
    const mode = body.mode || 'clean'; // 'clean' or 'demo'
    const isUserItem = (item: any) => item.userId === user.id || (!item.userId && user.id === DEFAULT_USER_ID);

    executeTransaction(db => {
      const now = new Date().toISOString();
      const currentMonth = now.slice(0, 7);

      if (mode === 'clean') {
        db.transactions = db.transactions.filter(t => !isUserItem(t));
        db.repaymentObligations = db.repaymentObligations.filter(o => !isUserItem(o));
        db.repaymentRecords = db.repaymentRecords.filter(r => !isUserItem(r));
        db.notifications = db.notifications.filter(n => !isUserItem(n));
        db.notifications.unshift({
          id: `notif-${Date.now()}`,
          userId: user.id,
          title: 'Workspace Reset',
          message: 'All your personal transactions have been cleared.',
          type: 'summary',
          read: false,
          createdAt: now,
        });
      } else {
        // Mode === 'student' or 'sample': Populate student financial data
        const studentTransactions: Transaction[] = [
          // 1. Pocket Money in Kotak
          {
            id: 'tx-std-1',
            title: 'November Pocket Money from Parents',
            amount: 6000,
            type: 'income',
            fromAccountId: null,
            toAccountId: 'acc-kotak',
            categoryId: 'cat-inc-1',
            categoryName: 'Pocket Money from Parents',
            date: `${currentMonth}-01`,
            time: '10:30',
            paymentMethod: 'UPI',
            notes: 'Monthly allowance sent by parents',
            tags: ['pocket-money', 'parents'],
            referenceId: 'UPI-PM-01',
            status: 'completed',
            createdAt: now,
            updatedAt: now,
          },
          // 2. Transfer to Jio UPI
          {
            id: 'tx-std-2',
            title: 'Weekly Canteen Allowance Transfer',
            amount: 1500,
            type: 'transfer',
            fromAccountId: 'acc-kotak',
            toAccountId: 'acc-jio',
            categoryId: 'cat-transfer',
            categoryName: 'Internal Transfer',
            date: `${currentMonth}-03`,
            time: '11:15',
            paymentMethod: 'UPI',
            notes: 'Moved weekly UPI spending money to Jio',
            tags: ['transfer', 'canteen'],
            status: 'completed',
            createdAt: now,
            updatedAt: now,
          },
          // 3. Books & Study
          {
            id: 'tx-std-3',
            title: 'College Reference Books & Class Notes',
            amount: 850,
            type: 'expense',
            fromAccountId: 'acc-kotak',
            toAccountId: null,
            categoryId: 'cat-exp-2',
            categoryName: 'Books & Study Material',
            date: `${currentMonth}-05`,
            time: '14:20',
            paymentMethod: 'Debit Card',
            notes: 'Semester textbook and class notebooks',
            tags: ['study', 'books'],
            referenceId: 'BK-992011',
            status: 'completed',
            createdAt: now,
            updatedAt: now,
          },
          // 4. Canteen Meals
          {
            id: 'tx-std-4',
            title: 'Campus Canteen Lunch & Chai',
            amount: 340,
            type: 'expense',
            fromAccountId: 'acc-jio',
            toAccountId: null,
            categoryId: 'cat-exp-1',
            categoryName: 'Food & Canteen',
            date: `${currentMonth}-10`,
            time: '13:30',
            paymentMethod: 'UPI',
            notes: 'Thali and chai at college canteen',
            tags: ['canteen', 'food'],
            referenceId: 'UPI-882194',
            status: 'completed',
            createdAt: now,
            updatedAt: now,
          },
          // 5. Mobile Recharge
          {
            id: 'tx-std-5',
            title: 'Monthly Mobile Recharge (28-day pack)',
            amount: 299,
            type: 'expense',
            fromAccountId: 'acc-airtel',
            toAccountId: null,
            categoryId: 'cat-exp-4',
            categoryName: 'Mobile Recharge & Wi-Fi',
            date: `${currentMonth}-12`,
            time: '09:45',
            paymentMethod: 'Net Banking',
            notes: '1.5GB/day data and unlimited calls plan',
            tags: ['recharge', 'phone'],
            referenceId: 'AIRTEL-98201',
            status: 'completed',
            createdAt: now,
            updatedAt: now,
          },
          // 6. Advance for Semester Project
          {
            id: 'tx-std-6',
            title: 'Advance for Semester Project Printing',
            amount: 500,
            type: 'advance',
            fromAccountId: 'acc-canara',
            toAccountId: 'acc-jio',
            categoryId: 'cat-advance',
            categoryName: 'Advance (Repayable)',
            date: `${currentMonth}-15`,
            time: '12:00',
            paymentMethod: 'UPI',
            notes: 'Temporary advance from reserve fund to be repaid',
            tags: ['advance', 'repayable'],
            isRepayable: true,
            obligationId: 'obl-std-1',
            status: 'completed',
            createdAt: now,
            updatedAt: now,
          },
          // 7. Partial Repayment
          {
            id: 'tx-std-7',
            title: 'Repayment of Project Advance to Canara',
            amount: 200,
            type: 'repayment',
            fromAccountId: 'acc-jio',
            toAccountId: 'acc-canara',
            categoryId: 'cat-repayment',
            categoryName: 'Repayment',
            date: `${currentMonth}-20`,
            time: '16:00',
            paymentMethod: 'UPI',
            notes: 'First partial repayment installment of ₹200. ₹300 remaining',
            tags: ['repayment', 'installment'],
            obligationId: 'obl-std-1',
            status: 'completed',
            createdAt: now,
            updatedAt: now,
          },
          // 8. Snacks & Chai
          {
            id: 'tx-std-8',
            title: 'Evening Chai & Samosa Hangout',
            amount: 120,
            type: 'expense',
            fromAccountId: 'acc-jio',
            toAccountId: null,
            categoryId: 'cat-exp-5',
            categoryName: 'Snacks & Chai Hangouts',
            date: `${currentMonth}-22`,
            time: '17:30',
            paymentMethod: 'UPI',
            notes: 'Snacks with college friends',
            tags: ['snacks', 'friends'],
            referenceId: 'UPI-77192',
            status: 'completed',
            createdAt: now,
            updatedAt: now,
          },
          // 9. Stationery
          {
            id: 'tx-std-9',
            title: 'Hostel Stationery & File Folders',
            amount: 160,
            type: 'expense',
            fromAccountId: 'acc-jio',
            toAccountId: null,
            categoryId: 'cat-exp-7',
            categoryName: 'College Supplies & Xerox',
            date: `${currentMonth}-25`,
            time: '15:10',
            paymentMethod: 'UPI',
            notes: 'Practical assignment folders and pens',
            tags: ['xerox', 'supplies'],
            status: 'completed',
            createdAt: now,
            updatedAt: now,
          },
        ];

        const studentObligation: RepaymentObligation = {
          id: 'obl-std-1',
          advanceTransactionId: 'tx-std-6',
          sourceAccountId: 'acc-canara',
          destinationAccountId: 'acc-jio',
          originalAmount: 500,
          totalRepaid: 200,
          remainingAmount: 300,
          status: 'partially_repaid',
          advanceDate: `${currentMonth}-15`,
          notes: 'Temporary advance for semester project printing. Outstanding remaining: ₹300',
          createdAt: now,
          updatedAt: now,
        };

        const studentRepaymentRecord: RepaymentRecord = {
          id: 'rec-std-1',
          obligationId: 'obl-std-1',
          repaymentTransactionId: 'tx-std-7',
          sourceAccountId: 'acc-jio',
          destinationAccountId: 'acc-canara',
          amount: 200,
          repaymentDate: `${currentMonth}-20`,
          notes: 'First partial repayment installment of ₹200 paid back',
          createdAt: now,
        };

        db.transactions = studentTransactions;
        db.repaymentObligations = [studentObligation];
        db.repaymentRecords = [studentRepaymentRecord];
        db.settings.isDemoData = false;

        db.notifications = [
          {
            id: `notif-${Date.now()}`,
            title: 'Student Wallet Ready',
            message: 'Pocket money and student expense ledger active.',
            type: 'summary',
            read: false,
            createdAt: now,
          },
          {
            id: `notif-${Date.now() + 1}`,
            title: 'Pending Repayment Obligation',
            message: 'Jio Daily UPI owes Canara Reserve ₹300 for project printing.',
            type: 'repayment',
            read: false,
            createdAt: now,
          },
        ];
      }
    });

    return NextResponse.json({ success: true, message: `System reset to ${mode} mode successfully.` });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
