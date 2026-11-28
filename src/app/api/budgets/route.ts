import { NextResponse } from 'next/server';
import { executeTransaction } from '@/lib/db';
import { getScopedUserData, DEFAULT_USER_ID } from '@/lib/auth';
import { round2 } from '@/lib/ledger';
import { Budget } from '@/lib/types';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const month = searchParams.get('month') || new Date().toISOString().slice(0, 7);

    const { scoped } = getScopedUserData(request);
    const monthBudgets = scoped.budgets.filter(b => b.month === month);

    // Calculate actual spending per category for this month
    const categorySpending: Record<string, number> = {};
    for (const t of scoped.transactions) {
      if (t.type === 'expense' && t.status === 'completed' && t.date.startsWith(month)) {
        categorySpending[t.categoryId] = round2((categorySpending[t.categoryId] || 0) + t.amount);
      }
    }

    const budgetsWithProgress = monthBudgets.map(b => {
      const category = scoped.categories.find(c => c.id === b.categoryId);
      const spent = categorySpending[b.categoryId] || 0;
      const remaining = round2(Math.max(0, b.budgetLimit - spent));
      const percentage = b.budgetLimit > 0 ? round2((spent / b.budgetLimit) * 100) : 0;

      let status: 'safe' | 'warning75' | 'alert90' | 'exceeded' = 'safe';
      if (percentage >= 100) status = 'exceeded';
      else if (percentage >= 90) status = 'alert90';
      else if (percentage >= 75) status = 'warning75';

      return {
        ...b,
        categoryName: category?.name || 'General Expense',
        categoryIcon: category?.icon || 'ShoppingBag',
        categoryColor: category?.color || '#D5851F',
        spent,
        remaining,
        percentage,
        status,
      };
    });

    const totalBudgetLimit = round2(monthBudgets.reduce((sum, b) => sum + b.budgetLimit, 0));
    const totalSpentInBudgeted = round2(budgetsWithProgress.reduce((sum, b) => sum + b.spent, 0));
    const overallPercentage = totalBudgetLimit > 0 ? round2((totalSpentInBudgeted / totalBudgetLimit) * 100) : 0;

    return NextResponse.json({
      success: true,
      data: {
        month,
        budgets: budgetsWithProgress,
        totalBudgetLimit,
        totalSpentInBudgeted,
        overallPercentage,
        categories: scoped.categories.filter(c => c.type === 'expense'),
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
    const { categoryId, budgetLimit, month, accountId, alertThreshold75, alertThreshold90, alertThreshold100 } = body;

    if (!categoryId || !budgetLimit) {
      return NextResponse.json({ success: false, error: 'Category and budget limit are required' }, { status: 400 });
    }

    const targetMonth = month || new Date().toISOString().slice(0, 7);
    const limit = round2(Number(budgetLimit));

    const result = executeTransaction<Budget>(db => {
      const isUserBudget = (b: any) => b.userId === user.id || (!b.userId && user.id === DEFAULT_USER_ID);
      const existingIdx = db.budgets.findIndex(b => isUserBudget(b) && b.categoryId === categoryId && b.month === targetMonth);
      const now = new Date().toISOString();

      if (existingIdx !== -1) {
        db.budgets[existingIdx].budgetLimit = limit;
        if (accountId !== undefined) db.budgets[existingIdx].accountId = accountId;
        if (alertThreshold75 !== undefined) db.budgets[existingIdx].alertThreshold75 = alertThreshold75;
        if (alertThreshold90 !== undefined) db.budgets[existingIdx].alertThreshold90 = alertThreshold90;
        if (alertThreshold100 !== undefined) db.budgets[existingIdx].alertThreshold100 = alertThreshold100;
        return db.budgets[existingIdx];
      }

      const newBudget: Budget = {
        id: `bgt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        userId: user.id,
        month: targetMonth,
        categoryId,
        accountId: accountId || null,
        budgetLimit: limit,
        alertThreshold75: alertThreshold75 ?? true,
        alertThreshold90: alertThreshold90 ?? true,
        alertThreshold100: alertThreshold100 ?? true,
        createdAt: now,
      };

      db.budgets.push(newBudget);
      return newBudget;
    });

    return NextResponse.json({ success: true, data: result });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
