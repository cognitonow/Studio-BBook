 
import { headers } from 'next/headers';
import { getAdminAuth } from '@/lib/firebase-server';
import type { DecodedIdToken } from 'firebase-admin/auth';

// Get the currently signed-in user, or null if there is none.
// This is a secure, server-only function, and it should be used in all server actions
// to guarantee that the user is authenticated.
export async function getAuthenticatedUser(): Promise<string | null> {
    const authorization = headers().get('Authorization');
    if (authorization) {
        const match = authorization.match(/^\s*Bearer\s+(.+)$/i);
        const idToken = match ? match[1] : '';

        if (idToken) {
            try {
                const auth = await getAdminAuth();
                const decodedToken = await auth.verifyIdToken(idToken, true);
                return decodedToken.uid;
            } catch (error: any) {
                if (error.code === 'auth/id-token-revoked') {
                    console.error('ID token has been revoked.', error);
                } else {
                    console.error('Error verifying ID token:', error);
                }
                return null;
            }
        }
    }
    return null;
}

export async function getAuthenticatedUserWithDetails(): Promise<DecodedIdToken | null> {
    const authorization = headers().get('Authorization');
    if (authorization) {
        const match = authorization.match(/^\s*Bearer\s+(.+)$/i);
        const idToken = match ? match[1] : '';

        if (idToken) {
            try {
                const auth = await getAdminAuth();
                const decodedToken = await auth.verifyIdToken(idToken, true);
                return decodedToken;
            } catch (error: any) {
                if (error.code === 'auth/id-token-revoked') {
                    console.error('ID token has been revoked.', error);
                } else {
                    console.error('Error verifying ID token:', error);
                }
                return null;
            }
        }
    }
    return null;
}
