import { NextResponse } from 'next/server';
import { readDatabase } from '@/lib/db';
import { verifyPassword, createSession, ensureDefaultUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  try {
    const body = await request.json();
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
