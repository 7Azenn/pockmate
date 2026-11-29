import { NextResponse } from 'next/server';
import { executeTransaction } from '@/lib/db';
import { getScopedUserData } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  try {
    const { user } = getScopedUserData(request);
    const body = await request.json().catch(() => ({}));
    const name = (body.name || user.fullName || '').trim();
    const email = (body.email || user.email || '').trim().toLowerCase();
    const subject = (body.subject || '').trim();
    const message = (body.message || '').trim();

    if (!name || name.length < 2) {
      return NextResponse.json({ success: false, error: 'Please enter your full name.' }, { status: 400 });
    }

    if (!email || !email.includes('@') || !email.includes('.')) {
      return NextResponse.json({ success: false, error: 'Please provide a valid email address so we can reply.' }, { status: 400 });
    }

    if (!message || message.length < 10) {
      return NextResponse.json({ success: false, error: 'Message must be at least 10 characters long.' }, { status: 400 });
    }

    const now = new Date().toISOString();

    executeTransaction(db => {
      // Add notification in user's vault
      db.notifications.unshift({
        id: `notif-contact-${Date.now()}`,
        userId: user.id,
        title: `Help Request Received: ${subject || 'General Inquiry'}`,
        message: `We received your message ("${message.slice(0, 60)}..."). Our team will follow up via ${email}.`,
        type: 'general',
        read: false,
        createdAt: now,
      });
    });

    return NextResponse.json({
      success: true,
      message: `Thank you, ${name}! Your inquiry has been received. Our student assistance team will reply to ${email} within 24 hours.`,
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: 'Failed to send message. Please try again or reach out on WhatsApp.' }, { status: 500 });
  }
}
