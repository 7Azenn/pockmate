import { NextResponse } from 'next/server';
import { readDatabase, executeTransaction } from '@/lib/db';
import { ensureDemoUserAnkit, createSession, DEMO_USER_ID } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function POST() {
  try {
    const db = readDatabase();
    const ankit = executeTransaction(database => {
      return ensureDemoUserAnkit(database);
    });

    const { cookieValue } = createSession(ankit.id);

    const response = NextResponse.json({
      success: true,
      user: {
        id: ankit.id,
        email: ankit.email,
        username: ankit.username,
        fullName: ankit.fullName,
        avatar: ankit.avatar,
      },
      message: 'Signed in as Ankit Kumar (Demo Student Account)',
    });

    response.headers.append('Set-Cookie', cookieValue);
    return response;
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: 'Failed to initialize demo session: ' + error.message },
      { status: 500 }
    );
  }
}
