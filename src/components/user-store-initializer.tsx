'use client';

import { useEffect } from 'react';
import { useFirebase } from '@/context/firebase-context';
import { useUserStore } from '@/hooks/use-user-store';
import { getCurrentUser } from '@/app/actions/user';

export function UserStoreInitializer() {
    const { user: authUser, loading } = useFirebase();
    const { setUser, setIsLoading } = useUserStore();

    useEffect(()=>{
        let mounted = true;
        const initializeUser = async ()=>{
            if (loading) return;
            setIsLoading(true);
            if (authUser) {
                try {
                    const userProfile = await getCurrentUser();
                    if (mounted) {
                        setUser(userProfile);
                    }
                } catch (error) {                    
                    console.error("Failed to fetch user profile:", error);
                    if (mounted) {
                        setUser(null); // Set user to null if profile fetch fails
                    }
                }
            } else if (mounted) {
                setUser(null);
            }
            if (mounted) {
                setIsLoading(false);
            }
        };
        initializeUser();
        return ()=>{
            mounted = false;
        };
    }, [
        authUser,
        setUser,
        setIsLoading,
        loading
    ]);

    return null;
}
