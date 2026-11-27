
'use client';

import {Card} from '@/components/ui/card';
import type {Provider, Badge, Service, BadgeLevel} from '@/lib/types';
import {Star, Heart} from 'lucide-react';
import Image from 'next/image';
import {Button} from './ui/button';
import { useInView } from 'react-intersection-observer';

interface ExploreProviderCardProps {
  provider: Provider;
  onCardClick: (provider: Provider) => void;
  onFavouriteClick: () => void;
  isFavourited: boolean;
}

const getBadgeColorScheme = (level?: BadgeLevel) => {
  switch (level) {
    case 'bronze': return 'bg-amber-100 text-amber-800';
    case 'silver': return 'bg-slate-200 text-slate-800';
    case 'gold': return 'bg-yellow-100 text-yellow-800';
    default: return 'bg-teal-100 text-teal-800';
  }
};

export function ExploreProviderCard({provider, onCardClick, onFavouriteClick, isFavourited}: ExploreProviderCardProps) {
  const { ref, inView } = useInView({
    triggerOnce: true,
    threshold: 0.1,
  });

  if (!provider) {
    return null;
  }

  const hasPortfolio = provider.portfolio && provider.portfolio.length > 0;
  const gridItems = hasPortfolio ?
    Array.from({length: 3}, (_, i) => provider.portfolio![i % provider.portfolio!.length]) :
    Array(3).fill(null);

  const [img1, img2, img3] = gridItems;

  const handleFavourite = (e: React.MouseEvent) => {
    e.stopPropagation();
    onFavouriteClick();
  };

  return (
    <Card
      ref={ref}
      onClick={() => onCardClick(provider)}
      className="w-full h-[600px] rounded-2xl overflow-hidden shadow-lg cursor-pointer group flex flex-col bg-white"
    >
      {/* Top 50%: Photo Grid */}
      <div className="relative h-1/2 w-full">
        {/* Background: 1+2 Photo Grid or Placeholders */}
        <div className="absolute inset-0 grid grid-cols-2 gap-px bg-gray-200">
          <div className="relative h-full w-full overflow-hidden">
            {inView && img1?.imageUrl ? (
              <Image src={img1.imageUrl} alt={`Portfolio image for ${provider.name} 1`} fill className="object-cover transition-transform duration-300 group-hover:scale-105" />
            ) : (
              <div className="w-full h-full bg-gray-100" />
            )}
          </div>
          <div className="grid grid-rows-2 gap-px">
            <div className="relative h-full w-full overflow-hidden">
              {inView && img2?.imageUrl ? (
                <Image src={img2.imageUrl} alt={`Portfolio image for ${provider.name} 2`} fill className="object-cover transition-transform duration-300 group-hover:scale-105" />
              ) : (
                <div className="w-full h-full bg-gray-100" />
              )}
            </div>
            <div className="relative h-full w-full overflow-hidden">
              {inView && img3?.imageUrl ? (
                <Image src={img3.imageUrl} alt={`Portfolio image for ${provider.name} 3`} fill className="object-cover transition-transform duration-300 group-hover:scale-105" />
              ) : (
                <div className="w-full h-full bg-gray-100" />
              )}
            </div>
          </div>
        </div>

        {/* Favourite Icon */}
        <Button
          onClick={handleFavourite}
          variant="ghost"
          size="icon"
          className="absolute top-2 right-2 z-10 h-10 w-10 rounded-full bg-black/20 text-white backdrop-blur-sm transition-all hover:bg-black/10 hover:scale-110"
        >
          <Heart
            className={`h-6 w-6 stroke-white transition-all duration-200 ${isFavourited ? 'fill-red-500 stroke-red-500' : 'fill-transparent'}`}
          />
        </Button>
      </div>

      {/* Bottom 50%: Content */}
      <div className="h-1/2 w-full p-4 flex flex-col text-gray-900">
        {/* Main Content Block */}
        <div>
          <h3 className="text-xl font-bold truncate">{provider.name}</h3>
          <p className="mt-1 text-sm text-gray-600 line-clamp-2">{provider.bio}</p>

          {/* Badges */}
          {provider.badges && provider.badges.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-2">
              {provider.badges.map((badge: Badge) => (
                <span key={badge.name} className={`px-2 py-1 text-xs font-semibold rounded-full ${getBadgeColorScheme(badge.level)}`}>
                  {badge.name}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Service List */}
        <div className="mt-4 space-y-2 flex-grow overflow-hidden">
          <h4 className="text-sm font-semibold text-gray-800">Top Services</h4>
          {provider.services && provider.services.length > 0 ? (
            <ul className="divide-y divide-gray-200 text-sm">
              {provider.services.slice(0, 3).map((service: Service) => (
                <li key={service.id} className="py-2 flex justify-between items-center">
                  <span className="font-medium text-gray-700 truncate pr-2">{service.name}</span>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <span className="font-semibold text-gray-600 w-16 text-right">${service.price.toFixed(2)}</span>
                    <span className="text-gray-500 w-16 text-right">{service.duration} min</span>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-gray-500 mt-2">No services listed.</p>
          )}
        </div>

        {/* Review Score */}
        <div className="flex items-center gap-2 pt-2 border-t border-gray-200">
          <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
          <span className="font-semibold text-sm">{provider.rating?.toFixed(1) || 'New'}</span>
          <span className="opacity-70 text-xs">({provider.reviewCount} reviews)</span>
        </div>
      </div>
    </Card>
  );
}
