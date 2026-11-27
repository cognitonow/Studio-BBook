'use client';

import 'lucide-react';
import 'next/image';
import type { Provider } from '@/lib/types';
import { X } from 'lucide-react';
import Image from 'next/image';

interface FavouriteProviderCardMobileProps {
  provider: Provider;
  onCardClick: (provider: Provider) => void;
  onRemove: () => void;
}

export function FavouriteProviderCardMobile({ provider, onCardClick, onRemove }: FavouriteProviderCardMobileProps) {
  return (
    <div className="flex items-center bg-white p-2 rounded-lg shadow-sm">
      <Image src={provider.profilePictureUrl} alt={provider.name} width={64} height={64} className="w-16 h-16 rounded-md object-cover mr-4" onClick={() => onCardClick(provider)} />
      <div className="flex-grow" onClick={() => onCardClick(provider)}>
        <h3 className="font-bold text-md">{provider.name}</h3>
        <p className="text-sm text-muted-foreground">{provider.specialties.join(', ')}</p>
      </div>
      <button onClick={onRemove} className="ml-4 p-2 text-muted-foreground">
        <X className="w-5 h-5" />
      </button>
    </div>
  );
}
