import { NextResponse } from 'next/server';
import { readDatabase } from '@/lib/db';
import { verifyPassword, createSession, ensureDefaultUser } from '@/lib/auth';
import { rateLimit, getClientIp } from '@/lib/rate-limit';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const { allowed, resetInMs } = rateLimit(`login:${ip}`, 6, 60 * 1000);

    if (!allowed) {
      const waitSeconds = Math.ceil(resetInMs / 1000);
      return NextResponse.json(
        { 
          success: false, 
          error: `Too many login attempts from this network. Please wait ${waitSeconds} seconds before trying again.` 
        },
        { status: 429 }
      );
    }

    const body = await request.json().catch(() => ({}));
    const identifier = (body.identifier || body.email || body.username || '').trim().toLowerCase();
    const password = body.password || '';

    if (!identifier || !password) {
      return NextResponse.json(
        { success: false, error: 'Please enter both your email/username and password.' },
        { status: 400 }
      );
    }

    const db = readDatabase();
    ensureDefaultUser(db);

    const user = db.users?.find(
      u => u.email.toLowerCase() === identifier || u.username.toLowerCase() === identifier
    );

    if (!user) {
      return NextResponse.json(
        { success: false, error: 'No student account found with those credentials.' },
        { status: 401 }
      );
    }

    const isValid = verifyPassword(password, user.passwordHash, user.salt);
    if (!isValid) {
      return NextResponse.json(
        { success: false, error: 'Invalid password. Please check and try again.' },
        { status: 401 }
      );
    }

    const { session, cookieValue } = createSession(user.id);

    const safeUser = {
      id: user.id,
      email: user.email,
      username: user.username,
      fullName: user.fullName,
      avatar: user.avatar,
    };

    const response = NextResponse.json({
      success: true,
      data: safeUser,
      message: `Welcome back, ${user.fullName}!`,
    });

    response.headers.set('Set-Cookie', cookieValue);
    return response;
  } catch (error: any) {
    console.error('Login error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Login failed.' },
      { status: 500 }
    );
  }
}
