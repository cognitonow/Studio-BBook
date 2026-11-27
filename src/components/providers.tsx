
'use client';

import {QueryClient, QueryClientProvider} from '@tanstack/react-query';
import {ReactQueryDevtools} from '@tanstack/react-query-devtools';
import {FirebaseProvider} from '@/context/firebase-context';
import {TooltipProvider} from '@/components/ui/tooltip';
import {UserStoreInitializer} from './user-store-initializer';
import {Suspense, useState} from 'react';
import {FullPageLoader} from './ui/full-page-loader';
import {firebaseConfig} from '@/lib/firebase-config';

interface ProvidersProps {
    children: React.ReactNode;
}

export function Providers({children}: ProvidersProps) {
  const [queryClient] = useState(() => new QueryClient());

  return (
    <Suspense fallback={<FullPageLoader />}>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <FirebaseProvider config={firebaseConfig}>
            {children}
            <UserStoreInitializer />
            <ReactQueryDevtools initialIsOpen={false} />
          </FirebaseProvider>
        </TooltipProvider>
      </QueryClientProvider>
    </Suspense>
  );
}
