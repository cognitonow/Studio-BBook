
'use client';

import { Suspense, ReactNode } from 'react';
import { useSearchParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { getProviders, searchProviders } from '@/app/actions/providers';
import ProviderCard from '@/components/provider-card';

function ProvidersPageContent() {
  const searchParams = useSearchParams();
  const query = searchParams?.get('query');

  const { data: providers, isLoading, error } = useQuery({
    queryKey: ['providers', query],
    queryFn: () => (query ? searchProviders(query) : getProviders()),
  });

  let content: ReactNode = null;

  if (isLoading) {
    content = <p>Loading providers...</p>;
  } else if (error) {
    content = <p className="text-red-500">Error loading providers. Please try again later.</p>;
  } else if (providers && providers.length > 0) {
    content = (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {providers.map((provider) => (
          <ProviderCard key={provider.id} provider={provider} />
        ))}
      </div>
    );
  } else {
    content = <p>No providers found.</p>;
  }

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">
        {query ? `Search results for "${query}"` : 'All Providers'}
      </h1>
      {content}
    </div>
  );
}

export default function ProvidersPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <ProvidersPageContent />
    </Suspense>
  );
}
