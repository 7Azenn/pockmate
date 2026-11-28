import { NextResponse } from 'next/server';
import { extractToken, destroySession } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  try {
    const token = extractToken(request);
    let cookieHeader = '';
    if (token) {
      cookieHeader = destroySession(token);
    } else {
      cookieHeader = 'pockmate_session=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0; Expires=Thu, 01 Jan 1970 00:00:00 GMT';
    }

    const response = NextResponse.json({
      success: true,
      message: 'Signed out successfully.',
    });

    response.headers.set('Set-Cookie', cookieHeader);
    return response;
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message || 'Logout failed' }, { status: 500 });
  }
}
