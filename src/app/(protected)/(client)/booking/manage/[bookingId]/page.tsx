
'use client';

import {useEffect, useState} from 'react';
import {getProviderByUserId} from '@/app/actions/providers';
import {getBookingById} from '@/app/actions/bookings';
import {getReviews} from '@/app/actions/review';
import {Booking, Provider, Review} from '@/lib/types';
import {ManageBookingPageClient} from '@/components/manage-booking/manage-booking-page-client';

export default function ManageBookingPage({params}: { params: { bookingId: string } }) {
  const [booking, setBooking] = useState<Booking | null>(null);
  const [provider, setProvider] = useState<Provider | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBookingData = async () => {
      try {
        const bookingDetails = await getBookingById(params.bookingId);
        setBooking(bookingDetails);
        if (bookingDetails) {
          const provider = await getProviderByUserId(bookingDetails.providerId);
          setProvider(provider);
          const providerReviews = await getReviews(bookingDetails.providerId);
          setReviews(providerReviews);
        }
      } catch (error) {
        console.error('Error fetching booking data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchBookingData();
  }, [params.bookingId]);

  if (loading) {
    return <div>Loading booking details...</div>;
  }

  if (!booking || !provider) {
    return <div>Booking not found.</div>;
  }

  return <ManageBookingPageClient booking={booking} provider={provider} reviews={reviews} />;
}
