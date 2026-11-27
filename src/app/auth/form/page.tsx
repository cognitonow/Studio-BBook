
'use client';

import {useEffect} from 'react';
import {useRouter} from 'next/navigation';
import {useUserStore} from '@/hooks/use-user-store';

export default function AuthPage() {
  const router = useRouter();
  const {user, isLoading} = useUserStore();

  useEffect(() => {
    if (!isLoading && user) {
      router.push('/dashboard');
    } else if (!isLoading && !user) {
      router.push('/sign-in');
    }
  }, [user, isLoading, router]);

  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-4rem)]">
      <h2 className="mt-4 text-xl font-semibold">Redirecting...</h2>
      <p className="text-muted-foreground">Please wait a moment.</p>
    </div>
  );
}
