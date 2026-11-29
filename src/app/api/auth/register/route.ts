import { NextResponse } from 'next/server';
import { executeTransaction, readDatabase } from '@/lib/db';
import { 
  hashPassword, 
  generateSalt, 
  createSession, 
  seedStarterDataForUser, 
  ensureDefaultUser 
} from '@/lib/auth';
import { rateLimit, getClientIp } from '@/lib/rate-limit';
import { User } from '@/lib/types';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const { allowed, resetInMs } = rateLimit(`register:${ip}`, 4, 60 * 1000);

    if (!allowed) {
      const waitSeconds = Math.ceil(resetInMs / 1000);
      return NextResponse.json(
        { 
          success: false, 
          error: `Too many registration attempts. Please wait ${waitSeconds} seconds before trying again.` 
        },
        { status: 429 }
      );
    }

    const body = await request.json().catch(() => ({}));
    const fullName = (body.fullName || '').trim();
    const email = (body.email || '').trim().toLowerCase();
    const username = (body.username || '').trim().toLowerCase();
    const password = body.password || '';

    if (!fullName || fullName.length < 2) {
      return NextResponse.json({ success: false, error: 'Full name must be at least 2 characters.' }, { status: 400 });
    }

    if (!email || !email.includes('@') || !email.includes('.')) {
      return NextResponse.json({ success: false, error: 'Please enter a valid email address.' }, { status: 400 });
    }

    if (!username || username.length < 3) {
      return NextResponse.json({ success: false, error: 'Username must be at least 3 characters.' }, { status: 400 });
    }

    if (!password || password.length < 6) {
      return NextResponse.json({ success: false, error: 'Password must be at least 6 characters.' }, { status: 400 });
    }

    // Check uniqueness
    const currentDb = readDatabase();
    ensureDefaultUser(currentDb);

    if (currentDb.users?.some(u => u.email.toLowerCase() === email)) {
      return NextResponse.json({ success: false, error: 'An account with this email already exists.' }, { status: 409 });
    }

    if (currentDb.users?.some(u => u.username.toLowerCase() === username)) {
      return NextResponse.json({ success: false, error: 'This username is already taken. Please choose another.' }, { status: 409 });
    }

    const salt = generateSalt();
    const passwordHash = hashPassword(password, salt);
    const now = new Date().toISOString();
    const userId = `usr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

    const newUser: User = {
      id: userId,
      email,
      username,
      fullName,
      passwordHash,
      salt,
      avatar: '/brand/pockmate-icon.svg',
      createdAt: now,
      updatedAt: now,
    };

    executeTransaction(db => {
      ensureDefaultUser(db);
      if (!db.users) db.users = [];
      db.users.push(newUser);
      seedStarterDataForUser(newUser, db);
    });

    const { session, cookieValue } = createSession(newUser.id);

    const safeUser = {
      id: newUser.id,
      email: newUser.email,
      username: newUser.username,
      fullName: newUser.fullName,
      avatar: newUser.avatar,
    };

    const response = NextResponse.json({
      success: true,
      data: safeUser,
      message: 'Account created successfully! Welcome to POCKMATE.',
    });

    response.headers.set('Set-Cookie', cookieValue);
    return response;
  } catch (error: any) {
    console.error('Registration error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to create account.' },
      { status: 500 }
    );
  }
}
