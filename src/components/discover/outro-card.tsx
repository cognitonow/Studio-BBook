'use client';

import { Button } from "@/components/ui/button";

export function OutroCard() {
  return (
    <div className="relative h-full w-full rounded-2xl overflow-hidden bg-gray-100 flex flex-col items-center justify-center text-center p-8">
      <h2 className="text-3xl font-bold font-headline mb-4">You&apos;ve reached the end!</h2>
      <p className="text-gray-600 mb-6">You&apos;ve seen all the available providers for now. Check back later for new additions, or adjust your filters to discover more options.</p>
      <div className="flex gap-4">
        <Button onClick={() => window.location.reload()}>Refresh</Button>
        <Button variant="outline">Adjust Filters</Button>
      </div>
    </div>
  );
}
