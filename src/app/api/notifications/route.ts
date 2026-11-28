import { NextResponse } from 'next/server';
import { executeTransaction } from '@/lib/db';
import { getScopedUserData, DEFAULT_USER_ID } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  try {
    const { scoped } = getScopedUserData(request);
    return NextResponse.json({ success: true, data: scoped.notifications });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const { user } = getScopedUserData(request);
    const body = await request.json();
    const { id, readAll } = body;

    executeTransaction(db => {
      const isUserNotif = (n: any) => n.userId === user.id || (!n.userId && user.id === DEFAULT_USER_ID);
      if (readAll) {
        db.notifications.forEach(n => {
          if (isUserNotif(n)) n.read = true;
        });
      } else if (id) {
        const notif = db.notifications.find(n => isUserNotif(n) && n.id === id);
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
    const { user } = getScopedUserData(request);
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    executeTransaction(db => {
      const isUserNotif = (n: any) => n.userId === user.id || (!n.userId && user.id === DEFAULT_USER_ID);
      if (id) {
        const idx = db.notifications.findIndex(n => isUserNotif(n) && n.id === id);
        if (idx !== -1) db.notifications.splice(idx, 1);
      } else {
        db.notifications = db.notifications.filter(n => !isUserNotif(n));
      }
    });

    return NextResponse.json({ success: true, message: 'Cleared' });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
