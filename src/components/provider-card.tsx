
'use client';

import {Card, CardContent, CardFooter, CardHeader, CardTitle} from '@/components/ui/card';
import {Button} from '@/components/ui/button';
import {Provider} from '@/lib/types';
import Link from 'next/link';
import {Star, MapPin} from 'lucide-react';

interface ProviderCardProps {
    provider: Provider;
}

export default function ProviderCard({provider}: ProviderCardProps) {
  const location = provider.locations && provider.locations.length > 0 && provider.locations[0].city && provider.locations[0].state ? `${provider.locations[0].city}, ${provider.locations[0].state}` : null;

  return (
    <Card className="overflow-hidden">
      <CardHeader className="p-4">
        <CardTitle className="text-xl font-bold mb-2">{provider.name}</CardTitle>
        {location && (
            <div className="flex items-center text-sm text-gray-500 mb-1">
                <MapPin size={14} className="mr-1" /> {location}
            </div>
        )}
      </CardHeader>
      <CardContent className="p-4">
        <p className="text-sm text-gray-600 mb-2">{provider.bio}</p>
        {provider.services && provider.services.length > 0 && (
            <div>
                <h4 className="font-semibold text-sm mb-1">Services:</h4>
                <ul className="text-sm text-gray-600 list-disc list-inside">
                    {provider.services.slice(0, 3).map(service => (
                        <li key={service.id}>{service.name}</li>
                    ))}
                </ul>
            </div>
        )}
      </CardContent>
      <CardFooter className="flex justify-between items-center p-4 bg-gray-50">
        <div className="flex items-center">
          <Star size={16} className="text-yellow-400 mr-1" />
          <span className="font-semibold">{provider.rating?.toFixed(1) || 'New'}</span>
          <span className="text-sm text-gray-500 ml-1">({provider.reviewCount ?? 0} reviews)</span>
        </div>
        <Link href={`/providers/${provider.id}`} passHref>
          <Button>View Profile</Button>
        </Link>
      </CardFooter>
    </Card>
  );
}
