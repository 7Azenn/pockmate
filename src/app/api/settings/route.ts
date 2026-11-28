import { NextResponse } from 'next/server';
import { readDatabase, executeTransaction } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const db = readDatabase();
    return NextResponse.json({ success: true, data: db.settings });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const { baseCurrency, pinProtection, pinHash, sessionTimeoutMinutes, lowBalanceThreshold, unusualSpendingThreshold, notificationPreferences } = body;

    const updated = executeTransaction(db => {
      if (!db.settings) {
        db.settings = {
          id: 'vault-settings',
          baseCurrency: 'INR',
          pinProtection: false,
          sessionTimeoutMinutes: 30,
          lowBalanceThreshold: 5000,
          unusualSpendingThreshold: 20000,
          notificationPreferences: {
            budgetAlerts: true,
            recurringReminders: true,
            repaymentReminders: true,
            lowBalanceAlerts: true,
            monthlySummary: true,
          },
          isDemoData: false,
          updatedAt: new Date().toISOString(),
        };
      }

      if (baseCurrency) db.settings.baseCurrency = baseCurrency;
      if (pinProtection !== undefined) db.settings.pinProtection = pinProtection;
      if (pinHash !== undefined) db.settings.pinHash = pinHash;
      if (sessionTimeoutMinutes) db.settings.sessionTimeoutMinutes = sessionTimeoutMinutes;
      if (lowBalanceThreshold) db.settings.lowBalanceThreshold = Number(lowBalanceThreshold);
      if (unusualSpendingThreshold) db.settings.unusualSpendingThreshold = Number(unusualSpendingThreshold);
      if (notificationPreferences) db.settings.notificationPreferences = { ...db.settings.notificationPreferences, ...notificationPreferences };
      db.settings.updatedAt = new Date().toISOString();

      return db.settings;
    });

    return NextResponse.json({ success: true, data: updated });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
