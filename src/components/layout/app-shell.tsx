'use client';

import { Header } from '@/components/layout/header';
import { useUserStore } from '@/hooks/use-user-store';
import { FullPageLoader } from '@/components/ui/full-page-loader';
import { Footer } from '@/components/layout/footer';

interface AppShellProps {
  children: React.ReactNode;
}

export default function AppShell({children}: AppShellProps) {
  const { isLoading } = useUserStore();

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1" aria-busy={isLoading}>
        {isLoading ? <FullPageLoader /> : children}
      </main>
      <div style={{ backgroundColor: 'red', height: '100px' }}></div>
      <Footer />
    </div>
  );
}
