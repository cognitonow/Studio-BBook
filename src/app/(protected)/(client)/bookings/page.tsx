'use client';

import {useState, useEffect} from 'react';
import {BookingsPageClient} from '@/components/bookings-page-client';
import {getClientDashboardData} from '@/app/actions/dashboard';
import type {Booking} from '@/lib/types';
import {useUserStore} from '@/hooks/use-user-store';

export default function ClientBookingsPage() {
  const {user} = useUserStore();
  const [initialBookings, setInitialBookings] = useState<{ upcoming: Booking[], past: Booking[] }>({upcoming: [], past: []});
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (user?.uid) {
      const fetchUserBookings = async () => {
        setIsLoading(true);
        try {
          const {upcomingBookings} = await getClientDashboardData();
          const now = new Date();
          const upcoming = upcomingBookings.filter((b: Booking) => new Date(b.startTime) >= now && b.status !== 'completed' && b.status !== 'cancelled');
          const past = upcomingBookings.filter((b: Booking) => new Date(b.startTime) < now || b.status === 'completed' || b.status === 'cancelled');
          setInitialBookings({upcoming, past});
        } catch (error) {
          console.error('Failed to fetch bookings:', error);
          setInitialBookings({upcoming: [], past: []});
        } finally {
          setIsLoading(false);
        }
      };
      fetchUserBookings();
    } else {
      // If there's no user, we're not loading anything.
      setIsLoading(false);
    }
  }, [user?.uid]);

  // Display a loading message while waiting for the user and their bookings.
  if (isLoading) {
    return <div className="container mx-auto py-12 px-4 text-center">Loading your bookings...</div>;
  }

  // If there's no user, prompt them to sign in.
  if (!user) {
    return <div className="container mx-auto py-12 px-4 text-center">Please sign in to see your bookings.</div>;
  }

  return <BookingsPageClient initialBookings={initialBookings} />;
}
