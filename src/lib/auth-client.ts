import { GoogleAuthProvider, onAuthStateChanged as onFirebaseAuthStateChanged, signInWithPopup, signOut as signOutFirebase, User as FirebaseUser, createUserWithEmailAndPassword, updateProfile } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { UserRole } from './types';

export const signInWithGoogle = () => {
    const provider = new GoogleAuthProvider();
    return signInWithPopup(auth, provider);
};

export const signOut = () => {
    return signOutFirebase(auth);
};

export const onAuthStateChanged = (callback: (user: FirebaseUser | null) => void) => {
    return onFirebaseAuthStateChanged(auth, callback);
};

export const signUpWithEmail = async ({ name, email, password, role }: { name: string, email: string, password: string, role: UserRole }) => {
    try {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;
        
        await updateProfile(user, { displayName: name });

        const idToken = await user.getIdToken();
        const response = await fetch('/api/user', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${idToken}`,
            },
            body: JSON.stringify({ uid: user.uid, role }),
        });

        if (!response.ok) {
            // If the API call fails, delete the user to keep things clean.
            await user.delete();
            let errorMessage = 'Failed to create user role on server.';
            try {
                const errorData = await response.json();
                errorMessage = errorData.error || errorMessage;
            } catch (jsonError) {
                // Response body wasn't valid JSON. The default message is fine.
            }
            throw new Error(errorMessage);
        }

        return { user, error: null };
    } catch (err: any) {
        const error = {
            code: err.code || 'signup-error',
            message: err.message,
        };
        return { user: null, error };
    }
};
