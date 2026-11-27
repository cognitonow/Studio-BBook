
import type { Provider } from '@/lib/types';
import { ProviderCard } from '@/components/discover/provider-card';

interface FavouritesListProps {
  providers: Provider[];
}

export function FavouritesList({ providers }: FavouritesListProps) {
  return (
    <div>
      <h2 className="text-2xl font-bold mb-4">Your Favourites</h2>
      {providers.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {providers.map((provider) => (
            <ProviderCard key={provider.id} provider={provider} />
          ))}
        </div>
      ) : (
        <p className="text-muted-foreground">You haven&apos;t favourited any providers yet.</p>
      )}
    </div>
  );
}
