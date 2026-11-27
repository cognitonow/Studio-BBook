'use client';
import {initializeApp, getApp, getApps, FirebaseApp, FirebaseOptions} from 'firebase/app';
import {getAuth, Auth, User, onAuthStateChanged} from 'firebase/auth';
import {getFirestore, Firestore, doc, getDoc, DocumentReference, DocumentData} from 'firebase/firestore';
import {getFunctions, Functions} from 'firebase/functions';
import {createContext, useContext, useEffect, useState, useRef} from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useUserStore } from '@/hooks/use-user-store';
import type { User as AppUser } from '@/lib/types';

interface FirebaseContextValue {
  app: FirebaseApp | null;
  auth: Auth | null;
  db: Firestore | null;
  functions: Functions | null;
  user: User | null;
  loading: boolean;
}

const FirebaseContext = createContext<FirebaseContextValue>({app: null, auth: null, db: null, functions: null, user: null, loading: true});

export function useFirebase() {
  return useContext(FirebaseContext);
}

export function FirebaseProvider({children, config}: {children: React.ReactNode, config: FirebaseOptions}) {
  const [firebase, setFirebase] = useState<Omit<FirebaseContextValue, 'user' | 'loading'>>({app: null, auth: null, db: null, functions: null});
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();
  const pathnameRef = useRef(pathname);

  useEffect(() => {
    pathnameRef.current = pathname;
  }, [pathname]);

  const { setUser: setAppUser } = useUserStore();
  const onboardingRedirectDoneRef = useRef(false);

  useEffect(() => {
    if (config && !firebase.app) {
      try {
        const app = getApps().length ? getApp() : initializeApp(config);
        const auth = getAuth(app);
        const db = getFirestore(app);
        const functions = getFunctions(app);
        setFirebase({app, auth, db, functions});
      } catch (e) {
        console.error("Failed to initialize Firebase", e);
        setLoading(false); 
      }
    }
  }, [config, firebase.app]);

  useEffect(() => {
    if (firebase.auth) {
        const unsubscribe = onAuthStateChanged(firebase.auth, async (user) => {
            setUser(user);
            onboardingRedirectDoneRef.current = false;

            if (user) {
              // User is signed in. Sync session cookie.
              try {
                  const token = await user.getIdToken();
                  await fetch('/api/auth/session', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({ token }),
                  });
              } catch (error) {
                  console.error('Failed to create session cookie:', error);
              }

              // Explicitly check for firebase.db inside the async callback.
              if (firebase.db) {
                try {
                  const userDocRef = doc(firebase.db, 'users', user.uid);
                  const userDocSnap = await getDoc(userDocRef);
                  if (userDocSnap.exists()) {
                    const appUser = userDocSnap.data() as AppUser;
                    setAppUser(appUser);
    
                    if (appUser.role === 'provider' && !appUser.onboardingCompleted && pathnameRef.current && !pathnameRef.current.startsWith('/auth/provider-signup') && !onboardingRedirectDoneRef.current) {
                      onboardingRedirectDoneRef.current = true;
                      router.push('/auth/provider-signup');
                    }
                  } else {
                     setAppUser(null);
                  }
                } catch (error) {
                  console.error("Error fetching user document:", error);
                  setAppUser(null);
                } finally {
                  setLoading(false);
                }
              } else {
                console.error("Firestore instance (db) is null during auth state change.");
                setAppUser(null);
                setLoading(false);
              }
            } else {
              // User is signed out. Clear session cookie.
              try {
                  await fetch('/api/auth/session', {
                      method: 'DELETE',
                  });
              } catch (error) {
                  console.error('Failed to delete session cookie:', error);
              }
              setAppUser(null);
              setLoading(false);
            }
        });

        return () => unsubscribe();
    } else {
        setLoading(false);
    }
  }, [firebase, router, setAppUser]);

  return (
    <FirebaseContext.Provider value={{...firebase, user, loading}}>
      {children}
    </FirebaseContext.Provider>
  );
}
