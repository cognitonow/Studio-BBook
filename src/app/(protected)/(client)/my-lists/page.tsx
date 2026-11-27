'use client';

import {useEffect, useState} from 'react';
import {useFirebase} from '@/context/firebase-context';
import {Provider} from '@/lib/types';
import ProviderCard from '@/components/provider-card';
import {getFavouriteProviders} from '@/app/actions/providers';
import { useUserStore } from '@/hooks/use-user-store';

export default function MyListsPage() {
  const {user: authUser, loading} = useFirebase();
  const {user} = useUserStore();
  const [favouriteProviders, setFavouriteProviders] = useState<Provider[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    if (authUser) {
      const fetchFavourites = async () => {
        try {
          const providers = await getFavouriteProviders(authUser.uid);
          if (isMounted) {
            setFavouriteProviders(providers);
          }
        } catch (err) {
          if (isMounted) {
            setError('Failed to load favourite providers. Please try again later.');
          }
          console.error(err);
        } 
      };

      fetchFavourites();
    } else {
        setFavouriteProviders([]);
    }

    return () => {
      isMounted = false;
    };
  }, [authUser]);

  return (
    <div className="container mx-auto max-w-4xl space-y-8 px-4 py-8">
      <h2 className="text-3xl font-bold tracking-tight">My Favourite Providers</h2>

      {error && (
        <div className="text-center py-12 text-red-500">
          <p>{error}</p>
        </div>
      )}

      <section id="favourite-providers-list">
        {loading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {Array.from({length: 4}).map((_, index) => (
              <div key={`skeleton-${index}`} className="border rounded-lg p-4 bg-white dark:bg-gray-800 shadow animate-pulse">
                <div className="w-full h-40 bg-gray-200 dark:bg-gray-700 rounded-md mb-4"></div>
                <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-3/4 mb-2"></div>
                <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/2"></div>
              </div>
            ))}
          </div>
        )}

        {!loading && !error && favouriteProviders.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {favouriteProviders.map((provider) => (
              <ProviderCard key={provider.id} provider={provider} />
            ))}
          </div>
        )}

        {!loading && !error && favouriteProviders.length === 0 && (
          <div className="text-center py-12">
            <p className="text-lg text-gray-500 dark:text-gray-400">You haven&apos;t added any providers to your favourites yet.</p>
            <p className="mt-2 text-sm text-gray-400 dark:text-gray-500">Start exploring and save the providers you love!</p>
          </div>
        )}
      </section>
    </div>
  );
}
