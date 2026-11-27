
'use client';

import {Card, CardContent, CardHeader, CardTitle} from '@/components/ui/card';
import {Booking, Provider, Review} from '@/lib/types';
import {Star} from 'lucide-react';

interface BookingSummaryClientProps {
    booking: Booking;
    provider: Provider;
    reviews: Review[];
}

export function BookingSummaryClient({booking, provider, reviews}: BookingSummaryClientProps) {
  const averageRating = reviews.length > 0 ?
        (reviews.reduce((acc, review) => acc + review.rating, 0) / reviews.length).toFixed(1) :
        'No reviews yet';

  const serviceName = provider.services?.find(s => s.id === booking.serviceId)?.name || 'Unknown Service';

  let formattedDate: string = 'N/A';
  let formattedTime: string = 'N/A';

  if (booking.startTime) {
    const date = new Date(booking.startTime);
    if (date instanceof Date && !isNaN(date.getTime())) {
        formattedDate = date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
        });
        formattedTime = date.toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit',
            hour12: true,
        });
    } else {
        formattedDate = 'Invalid Date';
        formattedTime = 'Invalid Time';
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Booking Summary</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col space-y-4">
          <div className="flex justify-between">
            <span className="font-semibold">Provider:</span>
            <span>{provider.name}</span>
          </div>
          <div className="flex justify-between">
            <span className="font-semibold">Service:</span>
            <span>{serviceName}</span>
          </div>
          <div className="flex justify-between">
            <span className="font-semibold">Date:</span>
            <span>{formattedDate}</span>
          </div>
          <div className="flex justify-between">
            <span className="font-semibold">Time:</span>
            <span>{formattedTime}</span>
          </div>
          <div className="flex justify-between">
            <span className="font-semibold">Status:</span>
            <span>{booking.status}</span>
          </div>
          <div className="border-t pt-4">
            <h3 className="font-semibold">Provider Information</h3>
            <div className="flex items-center">
              <Star className="text-yellow-400" size={16} />
              <span className="ml-1">{averageRating} ({reviews.length} reviews)</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
