import { NextResponse } from 'next/server';
import { runFinancialScenarios } from '@/lib/test-runner';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const result = runFinancialScenarios(false);
    return NextResponse.json({ success: true, data: result });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
