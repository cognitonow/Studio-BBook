import {cookies} from 'next/headers';
import {NextResponse} from 'next/server';

export const dynamic = 'force-dynamic';

const SESSION_COOKIE_NAME = '__session';

export async function GET() {
  console.log('GET /api/auth/session/logout: Attempting to clear session cookie...');

  try {
    const cookieStore = cookies();
    const sessionCookie = cookieStore.get(SESSION_COOKIE_NAME);

    if (!sessionCookie) {
      console.log('GET /api/auth/session/logout: No session cookie found to clear.');
      return NextResponse.json({status: 'success', message: 'No session to clear.'});
    }

    cookieStore.set(SESSION_COOKIE_NAME, '', {
      maxAge: 0,
      httpOnly: true,
      secure: process.env.NODE_ENV !== 'development',
      path: '/',
    });

    console.log('GET /api/auth/session/logout: Session cookie cleared successfully.');
    return NextResponse.json({status: 'success'});
  } catch (error) {
    console.error('Error clearing session cookie:', error);
    return new NextResponse('Internal Server Error', {status: 500});
  }
}
