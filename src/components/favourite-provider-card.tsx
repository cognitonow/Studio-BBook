'use client';

import 'lucide-react';
import 'next/image';
import 'react-intersection-observer';
import type { Provider } from '@/lib/types';
import { X } from 'lucide-react';
import Image from 'next/image';
import { useInView } from 'react-intersection-observer';

interface FavouriteProviderCardProps {
  provider: Provider;
  onClick: () => void;
  onRemove: () => void;
}

export function FavouriteProviderCard({ provider, onClick, onRemove }: FavouriteProviderCardProps) {
  const { ref, inView } = useInView({
    triggerOnce: true,
    threshold: 0.1,
  });

  return (
    <div ref={ref} className="relative rounded-lg overflow-hidden shadow-lg h-full cursor-pointer group" onClick={onClick}>
        {inView && <Image src={provider.profilePictureUrl} alt={provider.name} layout="fill" objectFit="cover" className="w-full h-full" />}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent p-4 flex flex-col justify-end">
            <h3 className="text-white font-bold text-lg">{provider.name}</h3>
            <p className="text-white/80 text-sm">{provider.specialties.join(', ')}</p>
        </div>
        {onRemove && (
            <button onClick={(e) => {e.stopPropagation(); onRemove();}} className="absolute top-2 right-2 p-1.5 bg-black/50 rounded-full text-white/80 hover:bg-black/70 hover:text-white transition-all">
                <X className="w-4 h-4" />
            </button>
        )}
    </div>
  );
}
