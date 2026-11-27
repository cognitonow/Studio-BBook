
'use client';

import type { Provider } from '@/lib/types';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Star } from 'lucide-react';
import Image from 'next/image';
import { useInView } from 'react-intersection-observer';

interface ProviderCardProps {
  provider: Provider;
}

export function ProviderCard({ provider }: ProviderCardProps) {
  const { ref, inView } = useInView({
    triggerOnce: true,
    threshold: 0.1,
  });

  return (
    <Card ref={ref} className="overflow-hidden transform transition-transform hover:scale-105">
      <CardHeader className="p-0">
        <Image 
          src={inView ? provider.profilePictureUrl || '/placeholder.jpg' : '/placeholder.jpg'}
          alt={provider.name} 
          width={300}
          height={200}
          className="w-full h-48 object-cover"
        />
      </CardHeader>
      <CardContent className="p-4">
        <h3 className="text-lg font-bold truncate">{provider.name}</h3>
        <p className="text-sm text-muted-foreground line-clamp-2">{provider.bio}</p>
        <div className="flex flex-wrap gap-2 mt-2">
          {provider.specialties.slice(0, 2).map((specialty) => (
            <Badge key={specialty} variant="secondary">{specialty}</Badge>
          ))}
        </div>
      </CardContent>
      <CardFooter className="flex justify-between items-center p-4 bg-muted/40">
        <div className="flex items-center gap-1">
          <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
          <span className="text-sm font-semibold">{provider.rating?.toFixed(1) ?? 'N/A'}</span>
          <span className="text-xs text-muted-foreground">({provider.reviewCount ?? 0})</span>
        </div>
        <a href={`/providers/${provider.id}`} className="text-sm font-semibold text-primary hover:underline">
          View Profile
        </a>
      </CardFooter>
    </Card>
  );
}
