import { NextResponse } from 'next/server';
import { readDatabase, executeTransaction } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const db = readDatabase();
    return NextResponse.json({ success: true, data: db.notifications });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const { id, readAll } = body;

    executeTransaction(db => {
      if (readAll) {
        db.notifications.forEach(n => { n.read = true; });
      } else if (id) {
        const notif = db.notifications.find(n => n.id === id);
        if (notif) notif.read = true;
      }
    });

    return NextResponse.json({ success: true, message: 'Updated' });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    executeTransaction(db => {
      if (id) {
        const idx = db.notifications.findIndex(n => n.id === id);
        if (idx !== -1) db.notifications.splice(idx, 1);
      } else {
        db.notifications = [];
      }
    });

    return NextResponse.json({ success: true, message: 'Cleared' });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
