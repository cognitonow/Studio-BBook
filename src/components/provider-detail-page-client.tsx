import 'react';
import 'lucide-react';
import 'sonner';

'use client';

import { useState, useTransition } from 'react';
import { Button } from '@/components/ui/button';
import { Heart } from 'lucide-react';
import { useUserStore } from '@/hooks/use-user-store';
import { toggleFavouriteProvider } from '@/app/actions/user';
import { toast } from 'sonner';

interface FavouriteButtonProps {
  providerId: string;
}

export function FavouriteButton({ providerId }: FavouriteButtonProps) {
  const { user, setUser } = useUserStore();
  const [isPending, startTransition] = useTransition();

  if (!user) return null;

  const isFavourited = user.favouriteProviders.includes(providerId);

  const handleToggleFavourite = () => {
    startTransition(async () => {
      try {
        await toggleFavouriteProvider(user.id, providerId, !isFavourited);
        setUser({
          ...user,
          favouriteProviders: isFavourited
            ? user.favouriteProviders.filter((id: string) => id !== providerId)
            : [...user.favouriteProviders, providerId],
        });
        toast.success(isFavourited ? 'Removed from favourites' : 'Added to favourites');
      } catch (error) {
        toast.error('Failed to update favourites');
      }
    });
  };

  return (
    <Button
      variant="outline"
      size="icon"
      onClick={handleToggleFavourite}
      disabled={isPending}
      aria-label={isFavourited ? 'Unfavourite provider' : 'Favourite provider'}
    >
      <Heart className={isFavourited ? 'fill-red-500 text-red-500' : 'text-gray-500'} />
    </Button>
  );
}
