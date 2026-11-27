import './globals.css';
import type { Metadata } from 'next';
import { Providers } from '@/components/providers';
import { FirebaseProvider } from '@/context/firebase-context';
import { QueryProvider } from '@/lib/query-provider';
import { getFirebaseWebAppConfig } from '@/lib/firebase-server';

export const metadata: Metadata = {
  title: 'Beauty Book',
  description: 'Your one-stop solution for beauty services.',
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const config = await getFirebaseWebAppConfig();
  
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <FirebaseProvider config={config}>
          <QueryProvider>
            <Providers>{children}</Providers>
          </QueryProvider>
        </FirebaseProvider>
      </body>
    </html>
  );
}
