
'use client';

import {useState} from 'react';
import type {Provider, Review, Service} from '@/lib/types';
import {Star, Tag, Clock, DollarSign, ChevronDown, ChevronUp, Link as LinkIcon} from 'lucide-react';
import Image from 'next/image';
import {Tabs, TabsContent, TabsList, TabsTrigger} from '@/components/ui/tabs';
import {ReviewCard} from './manage-booking/review-card';
import {Button} from './ui/button';

interface ProviderProfileViewProps {
  provider: Provider;
  reviews?: Review[];
  services?: Service[];
}

export function ProviderProfileView({provider, reviews = [], services = []}: ProviderProfileViewProps) {
  const [showAllServices, setShowAllServices] = useState(false);

  if (!provider) {
    return null;
  }

  const portfolio = provider.portfolio || [];
  const displayedServices = showAllServices ? services : services.slice(0, 5);

  const imagePortfolioItems = portfolio.filter((item: { type?: string; imageUrl?: string }) => item.type === 'image' || item.imageUrl);

  return (
    <div className="h-[90vh] overflow-y-auto bg-white">
      {/* Header with Profile Picture and Name */}
      <div className="relative h-48 md:h-64 w-full">
        <Image
          src={provider.profilePictureUrl || 'https://placehold.co/800x400'}
          alt={`Profile image for ${provider.name}`}
          fill
          sizes="100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
        <div className="absolute bottom-0 left-0 p-6">
          <h1 className="text-3xl font-bold text-white leading-tight">{provider.name}</h1>
          <p className="text-md text-gray-200 mt-1 line-clamp-2">{provider.bio}</p>
        </div>
      </div>

      {/* Main Content with Tabs */}
      <div className="p-4 sm:p-6">
        <Tabs defaultValue="services">
            <TabsList className="grid w-full grid-cols-3 gap-2 sm:gap-4 p-0 border-.b pb-4">
                <TabsTrigger value="services" className="flex-row items-center justify-center gap-2 p-2 bg-transparent rounded-md h-auto data-[state=active]:bg-gray-100 data-[state=active]:shadow-sm transition-all duration-200 hover:bg-gray-100/50 cursor-pointer">
                    <Tag className="w-4 h-4 text-gray-600" />
                    <span className="text-sm font-medium text-gray-800">
                        {services.length} <span className="hidden sm:inline">Services</span>
                    </span>
                </TabsTrigger>
                <TabsTrigger value="reviews" className="flex-row items-center justify-center gap-2 p-2 bg-transparent rounded-md h-auto data-[state=active]:bg-gray-100 data-[state=active]:shadow-sm transition-all duration-200 hover:bg-gray-100/50 cursor-pointer">
                    <Star className="w-4 h-4 text-gray-600" />
                    <span className="text-sm font-medium text-gray-800">
                        {`${provider.rating?.toFixed(1) || 'New'}`} <span className="hidden sm:inline">({provider.reviewCount || 0})</span>
                    </span>
                </TabsTrigger>
                <TabsTrigger value="portfolio" className="flex-row items-center justify-center gap-2 p-2 bg-transparent rounded-md h-auto data-[state=active]:bg-gray-100 data-[state=active]:shadow-sm transition-all duration-200 hover:bg-gray-100/50 cursor-pointer">
                    <LinkIcon className="w-4 h-4 text-gray-600" />
                    <span className="text-sm font-medium text-gray-800">
                        {imagePortfolioItems.length} <span className="hidden sm:inline">Portfolio</span>
                    </span>
                </TabsTrigger>
            </TabsList>

          {/* Services Tab */}
          <TabsContent value="services" className="mt-6">
            <div className="space-y-4">
              {displayedServices.map(service => (
                <div key={service.id} className="p-4 border rounded-lg hover:bg-gray-50 transition-colors">
                  <h3 className="font-semibold text-lg text-gray-800">{service.name}</h3>
                  <p className="text-sm text-gray-600 mt-1">{service.description}</p>
                  <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
                    <div className="flex items-center gap-1.5">
                      <Clock className="w-4 h-4" />
                      <span>{service.duration ?? 0} min</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <DollarSign className="w-4 h-4" />
                      <span>${service.price?.toFixed(2) ?? '0.00'}</span>
                    </div>
                  </div>
                </div>
              ))}
              {services.length > 5 && (
                <Button variant="outline" className="w-full mt-4" onClick={() => setShowAllServices(!showAllServices)}>
                  {showAllServices ? (
                    <><ChevronUp className="mr-2 h-4 w-4" />Show Less</>
                  ) : (
                    <><ChevronDown className="mr-2 h-4 w-4" />{`Show All ${services.length} Services`}</>
                  )}
                </Button>
              )}
            </div>
          </TabsContent>

          {/* Reviews Tab */}
          <TabsContent value="reviews" className="mt-6">
            {reviews.length > 0 ? (
              <div className="space-y-4">
                {reviews.map(review => (
                  <ReviewCard key={review.id} review={review} />
                ))}
              </div>
            ) : (
              <div className="text-center py-10">
                <p className="text-gray-500">No reviews yet.</p>
              </div>
            )}
          </TabsContent>

          {/* Portfolio Tab */}
          <TabsContent value="portfolio" className="mt-6">
            {imagePortfolioItems.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {imagePortfolioItems.map((item: any, index: number) => (
                  <div key={item.imageUrl || index} className="group relative aspect-w-1 aspect-h-1 rounded-lg overflow-hidden border">
                        <>
                            <Image
                                src={item.url || item.imageUrl}
                                alt={item.caption || 'Portfolio image'}
                                fill
                                sizes="(max-width: 640px) 50vw, 33.3vw"
                                className="object-cover transition-transform duration-300 group-hover:scale-105"
                            />
                            {item.caption &&
                                <div className="absolute bottom-0 left-0 right-0 p-2 bg-gradient-to-t from-black/70 to-transparent">
                                    <p className="text-white text-xs font-medium truncate">{item.caption}</p>
                                </div>
                            }
                        </>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-10 border-2 border-dashed border-gray-300 rounded-lg bg-white min-h-[250px] flex flex-col items-center justify-center">
                <LinkIcon className="w-12 h-12 text-gray-400 mb-4" />
                <p className="text-lg font-semibold text-gray-600 mb-1">No Portfolio Items</p>
                <p className="text-sm text-muted-foreground">No portfolio items have been added yet.</p>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
