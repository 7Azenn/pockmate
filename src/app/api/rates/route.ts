import { NextResponse } from 'next/server';
import { readDatabase, executeTransaction } from '@/lib/db';
import { round2 } from '@/lib/ledger';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const db = readDatabase();
    return NextResponse.json({ success: true, data: db.exchangeRates });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const { fromCurrency, toCurrency, rate, effectiveDate } = body;

    if (!fromCurrency || !toCurrency || !rate) {
      return NextResponse.json({ success: false, error: 'From currency, to currency, and rate are required' }, { status: 400 });
    }

    const updated = executeTransaction(db => {
      const now = new Date().toISOString();
      const existing = db.exchangeRates.find(r => r.fromCurrency === fromCurrency && r.toCurrency === toCurrency);
      const newRate = round2(Number(rate));

      if (existing) {
        existing.rate = newRate;
        existing.effectiveDate = effectiveDate || now.slice(0, 10);
        existing.updatedAt = now;
        return existing;
      }

      const created = {
        id: `rate-${fromCurrency.toLowerCase()}-${toCurrency.toLowerCase()}`,
        fromCurrency,
        toCurrency,
        rate: newRate,
        effectiveDate: effectiveDate || now.slice(0, 10),
        updatedAt: now,
      };
      db.exchangeRates.push(created);
      return created;
    });

    return NextResponse.json({ success: true, data: updated });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
