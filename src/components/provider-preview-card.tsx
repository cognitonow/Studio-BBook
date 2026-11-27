'use client';

import {useEffect, useState} from 'react';
import type {Provider, Review} from '@/lib/types';
import {getReviews} from '@/app/actions/review';
import {Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription} from '@/components/ui/dialog';
import {ProviderProfileView} from './provider-profile-view';
import {Button} from './ui/button';
import {Heart, Loader2, X} from 'lucide-react';
import {cn} from '@/lib/utils';

interface ProviderPreviewCardProps {
  provider: Provider | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  isFavourited: boolean;
  onToggleFavourite: () => void;
}

export function ProviderPreviewCard({
  provider,
  open,
  onOpenChange,
  isFavourited,
  onToggleFavourite,
}: ProviderPreviewCardProps) {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (provider) {
      setIsLoading(true);
      getReviews(provider.id)
          .then(setReviews)
          .finally(() => setIsLoading(false));
    } else {
      setReviews([]);
    }
  }, [provider]);

  const handleFavouriteClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onToggleFavourite();
  };

  const services = provider?.services || [];

  const renderContent = () => {
    if (isLoading) {
        return (
          <div className="flex items-center justify-center h-full">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <span className="sr-only">Loading provider details...</span>
          </div>
        );
    }

    if (provider) {
        return (
          <ProviderProfileView
            provider={provider}
            reviews={reviews}
            services={services}
          />
        );
    }

    return null;
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[800px] w-full h-full md:h-[90vh] md:max-h-[1000px] flex flex-col p-0 gap-0">
        <DialogHeader>
          <DialogTitle className="sr-only">Provider Profile: {provider?.name || 'Loading'}</DialogTitle>
          <DialogDescription className="sr-only">
            This dialog shows a preview of the provider&apos;s profile, including their services and reviews.
          </DialogDescription>
        </DialogHeader>

        {/* Header with Buttons */}
        <div className="absolute top-4 right-4 z-20 flex items-center p-2">
          <div className="bg-white/80 backdrop-blur-sm p-1 rounded-full shadow-lg flex items-center gap-1">
            <Button
              variant="ghost"
              size="icon"
              onClick={handleFavouriteClick}
              className="h-10 w-10 rounded-full text-muted-foreground"
            >
              <Heart className={cn('h-5 w-5', isFavourited ? 'fill-red-500 stroke-red-500' : 'fill-transparent')} />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => onOpenChange(false)}
              className="h-10 w-10 rounded-full text-muted-foreground"
            >
              <X className="h-5 w-5" />
            </Button>
          </div>
        </div>

        <div className="flex-grow overflow-y-auto relative">
          <div className="rounded-2xl overflow-hidden h-full">
            {renderContent()}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
