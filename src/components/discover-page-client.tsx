'use client';

import {useState, useMemo, useEffect, Fragment} from 'react';
import type {Provider} from '@/lib/types';
import {Heart, ArrowLeft, ChevronsUpDown, Star} from 'lucide-react';
import {useToast} from '@/hooks/use-toast';
import {Button} from '@/components/ui/button';
import {ProviderPreviewCard} from './provider-preview-card';
import {ExploreStack} from './discover/explore-stack';
import {useDiscoverStore} from '@/hooks/use-discover-store';
import {DiscoverHeader} from './discover-header';
import {FavouriteProviderCard} from './favourite-provider-card';
import {useMediaQuery} from '@/hooks/use-media-query';
import {FavouriteProviderCardMobile} from './favourite-provider-card-mobile';
import {Collapsible, CollapsibleContent, CollapsibleTrigger} from '@/components/ui/collapsible';
import {toggleFavouriteProvider} from '@/app/actions/user';
import {useUserStore} from '@/hooks/use-user-store';

interface DiscoverPageClientProps {
  providers: Provider[];
  favouritedProviderIds: string[];
}

export function DiscoverPageClient({ providers, favouritedProviderIds: initialFavouritedIds }: DiscoverPageClientProps) {
  const {toast} = useToast();
  const {user} = useUserStore();
  const {
    allProviders,
    setAllProviders,
    filteredProviders,
    service,
    location,
    category,
  } = useDiscoverStore();

  useEffect(() => {
    setAllProviders(providers);
  }, [providers, setAllProviders]);

  const [favourites, setFavourites] = useState<Provider[]>([]);
  const [favouritedIds, setFavouritedIds] = useState<string[]>(initialFavouritedIds);
  const [isFavouritesOpen, setIsFavouritesOpen] = useState(true);
  const [isFeaturedOpen, setIsFeaturedOpen] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [previewingProvider, setPreviewingProvider] = useState<Provider | null>(null);

  const isMobile = useMediaQuery('(max-width: 767px)');

  useEffect(() => {
    if (allProviders.length > 0) {
        const initialFavourites = allProviders.filter(p => initialFavouritedIds.includes(p.id));
        setFavourites(initialFavourites);
    }
  }, [allProviders, initialFavouritedIds]);

  const providersForStack = useMemo(() =>
    (filteredProviders || []).filter((p) => !favouritedIds.includes(p.id)),
  [filteredProviders, favouritedIds]
  );

  const items = useMemo(() => {
    return [
      {isIntro: true},
      ...providersForStack,
      {isOutro: true},
    ];
  }, [providersForStack]);

  const handleToggleFavourite = async (provider: Provider) => {
    if (!user) {
        toast({ title: 'Please log in', description: 'You need to be logged in to favourite providers.', variant: 'destructive' });
        return;
    }

    const isCurrentlyFavourited = favouritedIds.includes(provider.id);
    const originalFavouritedIds = favouritedIds;
    const originalFavourites = favourites;

    // Immediately update UI for responsiveness
    if (isCurrentlyFavourited) {
        setFavouritedIds(prev => prev.filter(id => id !== provider.id));
        setFavourites(prev => prev.filter(p => p.id !== provider.id));
    } else {
        setFavouritedIds(prev => [...prev, provider.id]);
        setFavourites(prev => [provider, ...prev]);
    }

    try {
        await toggleFavouriteProvider(user.uid, provider.id, !isCurrentlyFavourited);
        toast({
            title: isCurrentlyFavourited ? 'Removed from Favourites' : 'Added to Favourites!',
            description: isCurrentlyFavourited ? undefined : `${provider.name} has been saved.`,
        });
    } catch (error) {
        // Revert UI on error
        setFavouritedIds(originalFavouritedIds);
        setFavourites(originalFavourites);
        toast({title: 'Error', description: 'Could not update favourites. Please try again.', variant: 'destructive'});
        console.error("Failed to toggle favourite", error);
    }
  };
  
  const handleNext = () => {
    if (currentIndex < items.length - 1) {
      setCurrentIndex(prev => prev + 1);
    }
  };

  const handleBack = () => {
    if (currentIndex > 0) {
      setCurrentIndex(prev => prev - 1);
    }
  };

  const handleCardClick = (provider: Provider) => setPreviewingProvider(provider);

  const isLastCard = currentIndex === items.length - 1;

  const featuredProviders = useMemo(() => allProviders.filter((p) => p.isFeatured), [allProviders]);

  const filterDescription = useMemo(() => {
    const parts = [];
    if (service) parts.push(<strong>{service}</strong>);
    if (category) parts.push(<>in <strong>{category}</strong></>);
    if (location) parts.push(<>near <strong>{location}</strong></>);
    if (parts.length === 0) return null;

    return <>{parts.map((part, index) => <Fragment key={index}>{index > 0 && ' '}{part}</Fragment>)}</>;
  }, [location, category, service]);

  return (
    <main className="container mx-auto max-w-4xl space-y-8 px-4 py-8">
      <DiscoverHeader />

        <div className="border-2 rounded-xl p-4 pt-12 bg-gray-50/50">
            <section id="discover-queue" className="relative">
                <div className="relative z-10 flex flex-col items-center justify-center bg-transparent">
                <div className="w-full max-w-[400px] h-[620px] mx-auto select-none">
                    <ExploreStack
                    items={items}
                    currentIndex={currentIndex}
                    onCardClick={handleCardClick}
                    onFavouriteClick={() => {
                        const item = items[currentIndex];
                        if (item && 'id' in item) {
                            handleToggleFavourite(item as Provider);
                        }
                    }}
                    favouritedProviderIds={favouritedIds}
                    />
                </div>
                </div>
            </section>

            <section className="hidden md:block mt-4">
                <div className="text-center text-sm text-muted-foreground mb-4">
                {filterDescription ? (
                        <>
                        Showing <strong>{filteredProviders.length}</strong> results for {filterDescription}
                        </>
                    ) : (
                        <>
                        Showing <strong>{filteredProviders.length}</strong> providers. Use the filters to narrow your search.
                        </>
                    )}
                </div>
                <div className="w-full flex justify-center gap-4 mt-4">
                <Button onClick={handleBack} variant="outline" aria-label="Back" disabled={currentIndex === 0}>
                    <ArrowLeft className="mr-2 h-4 w-4" /> Back
                </Button>
                <Button onClick={handleNext} variant="outline" aria-label="Next" disabled={isLastCard}>
                    Next <ArrowLeft className="ml-2 h-4 w-4 rotate-180" />
                </Button>
                </div>
            </section>
        </div>

      <section id="favourite-providers" className="mb-8">
        <Collapsible open={isFavouritesOpen} onOpenChange={setIsFavouritesOpen} defaultOpen={!isMobile}>
          <div className="border-2 rounded-xl p-4 bg-gray-50/50">
            <CollapsibleTrigger asChild>
              <h2 className="text-2xl font-bold mb-4 flex items-center cursor-pointer">
                <Heart className="w-6 h-6 mr-2" />
                        Your Favourites
                <ChevronsUpDown className="w-4 h-4 ml-2" />
              </h2>
            </CollapsibleTrigger>
            <CollapsibleContent>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 border-2 border-dashed border-gray-300 rounded-lg bg-white p-4 min-h-[250px]">
                {favourites.length > 0 ? (
                            favourites.map((provider) => (
                              <div key={provider.id} className="h-full">
                                {isMobile ? (
                                        <FavouriteProviderCardMobile
                                          provider={provider}
                                          onCardClick={handleCardClick}
                                          onRemove={() => handleToggleFavourite(provider)}
                                        />
                                    ) : (
                                        <FavouriteProviderCard
                                          provider={provider}
                                          onClick={() => handleCardClick(provider)}
                                          onRemove={() => handleToggleFavourite(provider)}
                                        />
                                    )}
                              </div>
                            ))
                        ) : (
                            <div className="col-span-1 md:col-span-4 flex flex-col items-center justify-center h-full">
                              <Heart className="w-12 h-12 text-gray-400 mb-4" />
                              <p className="text-lg font-semibold text-gray-600 mb-1">No Favourites Yet</p>
                              <p className="text-sm text-muted-foreground text-center max-w-xs">
                                Tap the heart icon on a provider&apos;s card to add them to your favourites.
                              </p>
                            </div>
                        )}
              </div>
            </CollapsibleContent>
          </div>
        </Collapsible>
      </section>

      <section id="featured-providers" className="mb-8">
        <Collapsible open={isFeaturedOpen} onOpenChange={setIsFeaturedOpen} defaultOpen={!isMobile}>
          <div className="border-2 rounded-xl p-4 bg-gray-50/50">
            <CollapsibleTrigger asChild>
              <h2 className="text-2xl font-bold mb-4 flex items-center cursor-pointer">
                <Star className="w-6 h-6 mr-2" />
                        Featured Providers
                <ChevronsUpDown className="w-4 h-4 ml-2" />
              </h2>
            </CollapsibleTrigger>
            <CollapsibleContent>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 border-2 border-dashed border-gray-300 rounded-lg bg-white p-4 min-h-[250px]">
                {featuredProviders.length > 0 ? (
                            featuredProviders.map((provider) => (
                              <div key={provider.id} className="h-full">
                                <FavouriteProviderCard provider={provider} onClick={() => handleCardClick(provider)} onRemove={() => {}} />
                              </div>
                            ))
                        ) : (
                            <div className="col-span-1 md:col-span-4 flex flex-col items-center justify-center h-full">
                              <Star className="w-12 h-12 text-gray-400 mb-4" />
                              <p className="text-lg font-semibold text-gray-600 mb-1">No Featured Providers</p>
                              <p className="text-sm text-muted-foreground text-center max-w-xs">
                                    Check back later to see our top-rated providers!
                              </p>
                            </div>
                        )}
              </div>
            </CollapsibleContent>
          </div>
        </Collapsible>
      </section>

      <ProviderPreviewCard
        provider={previewingProvider}
        open={!!previewingProvider}
        onOpenChange={(open) => {
          if (!open) setPreviewingProvider(null);
        }}
        isFavourited={!!previewingProvider && favouritedIds.includes(previewingProvider.id)}
        onToggleFavourite={() => {
            if (!previewingProvider) return;
            handleToggleFavourite(previewingProvider);
        }}
      />
    </main>
  );
}
