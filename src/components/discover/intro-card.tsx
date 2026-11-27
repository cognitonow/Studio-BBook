'use client';

import Image from 'next/image';

export function IntroCard() {
  return (
    <div className="relative h-full w-full rounded-2xl overflow-hidden bg-gray-100">
      <Image
        src="https://picsum.photos/800/1000"
        alt="Woman with beautiful makeup smiling"
        fill
        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
        className="object-cover"
        priority
      />
      {/* Lighter gradient for text readability */}
      <div className="absolute inset-0 bg-gradient-to-t from-white/70 via-white/20 to-transparent" />
      <div className="absolute bottom-0 left-0 right-0 p-4 md:p-6 text-gray-900">
        <div className="p-4 md:p-6 bg-white/60 backdrop-blur-md rounded-lg">
          <h2 className="text-2xl md:text-4xl font-bold font-headline">Elevate Your Beauty Routine</h2>
          <p className="mt-1 text-sm md:text-base text-gray-800">Discover top-rated salons and spas near you. Read reviews, browse services, and book your next appointment with confidence.</p>
          <p className="text-xl md:text-3xl font-display mt-2">swipe, connect, matched!</p>
        </div>
      </div>
    </div>
  );
}
