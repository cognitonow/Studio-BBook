
'use client';

import {useState} from 'react';
import {BookingSummaryClient} from './booking-summary-client';
import {ReviewForm} from './review-form';
import {Booking, Provider, Review} from '@/lib/types';
import { useUserStore } from '@/hooks/use-user-store';

interface ManageBookingPageClientProps {
    booking: Booking;
    provider: Provider;
    reviews: Review[];
}

export function ManageBookingPageClient({booking, provider, reviews: initialReviews}: ManageBookingPageClientProps) {
  const [reviews, setReviews] = useState(initialReviews);
  const { user } = useUserStore();

  const handleReviewSubmitted = (newReview: Review) => {
    setReviews([...reviews, newReview]);
  };

  const hasUserReviewed = user ? reviews.some((review) => review.clientId === user.id) : false;

  return (
    <div className="container mx-auto p-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div>
          <BookingSummaryClient booking={booking} provider={provider} reviews={reviews} />
        </div>
        <div>
          <h2 className="text-xl font-semibold mb-4">Reviews</h2>
          {reviews.map((review) => (
            <div key={review.id} className="mb-4 p-4 border rounded-lg">
              <p className="font-bold">{review.author}</p>
              <p>Rating: {review.rating}/5</p>
              <p>{review.comment}</p>
            </div>
          ))}
          {booking.status === 'completed' && !hasUserReviewed && (
            <ReviewForm
              bookingId={booking.id}
              providerId={provider.id}
              onReviewSubmitted={handleReviewSubmitted}
            />
          )}
        </div>
      </div>
    </div>
  );
}
