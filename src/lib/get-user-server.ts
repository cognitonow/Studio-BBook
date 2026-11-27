import 'next/headers';

import { getAdminAuth, getDb } from '@/lib/firebase-server';
import { User, UserRole } from '@/lib/types';
import { cookies } from 'next/headers';

export async function getUser(): Promise<User | null> {
    const token = cookies().get('__session')?.value;

    if (!token) {
        console.log('No session token found.');
        return null;
    }

    try {
        const auth = await getAdminAuth();
        const decodedToken = await auth.verifySessionCookie(token, true);
        const uid = decodedToken.uid;

        const db = await getDb();
        const userDoc = await db.collection('users').doc(uid).get();

        if (!userDoc.exists) {
            console.warn(`User document not found for UID: ${uid}. Creating it.`);
            // If the user exists in Auth but not in Firestore, you might want to create a profile.
            const newUser: User = {
                uid,
                id: uid,
                email: decodedToken.email || '',
                name: decodedToken.name || 'New User',
                profilePictureUrl: decodedToken.picture || '',
                role: UserRole.User, // Default role
                createdAt: new Date().toISOString(),
                onboardingCompleted: false,
                badges: [],
                favouriteProviders: [],
            };
            await db.collection('users').doc(uid).set(newUser);
            return newUser;
        }

        const userData = userDoc.data() as User;
        return {
            ...userData,
            uid, // Ensure UID is always present
        };

    } catch (error) {
        console.error("Error verifying session cookie or fetching user data:", error);
        // Deleting the cookie here is not allowed in Server Components.
        // This should be handled by a client-side action that calls a Server Action/API Route.
        // cookies().delete('__session'); 
        return null;
    }
}
