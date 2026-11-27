'use client';

import React, {useEffect} from 'react';
import type {Provider} from '@/lib/types';
import {useSprings, animated} from '@react-spring/web';
import {ExploreProviderCard} from '../explore-provider-card';
import {IntroCard} from './intro-card';
import {OutroCard} from './outro-card';

interface ExploreStackProps {
  items: (Provider | { isIntro?: boolean; isOutro?: boolean })[];
  currentIndex: number;
  onCardClick: (provider: Provider) => void;
  onFavouriteClick: () => void;
  favouritedProviderIds: string[];
}

const MAX_VISIBLE_CARDS = 15;

const from = () => ({transform: 'translateX(0px) translateY(0px) rotate(0deg) scale(1)'});

const to = (i: number, currentIndex: number, items: (Provider | { isIntro?: boolean; isOutro?: boolean; })[]) => {
  const offsetIndex = i - currentIndex;
  const isCurrent = i === currentIndex;
  const item = items[i];

  if (item && 'isOutro' in item && !isCurrent) {
    return { display: 'none', opacity: 0 };
  }

  if (offsetIndex < 0) {
    return {
      opacity: 0,
      display: 'none',
      transform: 'rotate(0deg) translateX(0px) translateY(0px) scale(1)',
    };
  }

  if (offsetIndex >= MAX_VISIBLE_CARDS) {
    return {display: 'none', opacity: 0};
  }

  const x = 0;
  const y = isCurrent ? 0 : offsetIndex * -4;
  const rot = isCurrent ? 0 : (offsetIndex * -1.5);
  const scale = isCurrent ? 1 : 1 - offsetIndex * 0.015;

  return {
    transform: `rotate(${rot}deg) translateX(${x}px) translateY(${y}px) scale(${scale})`,
    opacity: 1,
    display: 'block',
    zIndex: items.length - i,
  };
};

export function ExploreStack({
  items,
  currentIndex,
  onCardClick,
  onFavouriteClick,
  favouritedProviderIds,
}: ExploreStackProps) {
  const [springs, api] = useSprings(items.length, () => ({from: from()}));

  useEffect(() => {
    api.start((i) => to(i, currentIndex, items));
  }, [currentIndex, items, api]);

  return (
    <div className="relative w-full h-full flex items-center justify-center">
      {springs.map((props, i) => {
        const item = items[i];
        if (!item) return null;

        const isActionableCard = 'id' in item;
        const isCurrent = i === currentIndex;

        let cardContent = null;
        if ('isIntro' in item && item.isIntro) {
          cardContent = <IntroCard />;
        } else if ('isOutro' in item && item.isOutro) {
          cardContent = <OutroCard />;
        } else if (isActionableCard) {
          const provider = item as Provider;
          const isFavourited = favouritedProviderIds.includes(provider.id);

          cardContent = (
            <ExploreProviderCard
              provider={provider}
              onCardClick={() => onCardClick(provider)}
              onFavouriteClick={onFavouriteClick}
              isFavourited={isFavourited}
            />
          );
        }

        const key = isActionableCard ? item.id : `special-${i}`;

        return (
          <animated.div
            key={key}
            className="absolute w-full h-full"
            style={{
              ...props,
              transformOrigin: 'bottom left',
              pointerEvents: isCurrent ? 'auto' : 'none',
            }}
          >
            {cardContent}
          </animated.div>
        );
      })}
    </div>
  );
}
