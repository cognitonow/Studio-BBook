
import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/firebase-server';
import { UserRole } from '@/lib/types';

export async function POST(req: NextRequest) {
  console.log('--- /api/user POST request received ---');
  console.log('Request headers:', req.headers);
  try {
    const body = await req.json();
    console.log('Request body:', body);
    const { uid, role } = body;

    if (!uid || !role) {
      console.log('Missing uid or role in request body');
      return NextResponse.json({ error: 'Missing uid or role' }, { status: 400 });
    }
    console.log(`Received uid: ${uid}, role: ${role}`);

    if (!Object.values(UserRole).includes(role)) {
        console.log(`Invalid role: ${role}`);
        return NextResponse.json({ error: 'Invalid role' }, { status: 400 });
    }

    const db = await getDb();
    console.log('Database connection successful. Updating user role...');
    await db.collection('users').doc(uid).set({ role }, { merge: true });
    console.log('User role updated successfully in Firestore.');

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('--- Error in /api/user POST request ---');
    console.error(error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
