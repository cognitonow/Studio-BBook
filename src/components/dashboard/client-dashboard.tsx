
'use client';

import {useUserStore} from '@/hooks/use-user-store';
import {ClientDashboardData} from '@/lib/types';

interface ClientDashboardProps {
  dashboardData: ClientDashboardData;
}

export function ClientDashboard({dashboardData}: ClientDashboardProps) {
  const {user} = useUserStore();

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
        <section>
          <h2 className="text-xl font-semibold">Upcoming Bookings</h2>
          {dashboardData.upcomingBookings.length > 0 ? (
            <ul>
              {dashboardData.upcomingBookings.map(booking => (
                <li key={booking.id}>{booking.serviceId} on {new Date(booking.startTime).toLocaleDateString()}</li>
              ))}
            </ul>
          ) : (
            <p>You have no upcoming bookings.</p>
          )}
        </section>
        <section>
          <h2 className="text-xl font-semibold">Past Bookings</h2>
          {dashboardData.pastBookings.length > 0 ? (
            <ul>
              {dashboardData.pastBookings.map(booking => (
                <li key={booking.id}>{booking.serviceId} on {new Date(booking.startTime).toLocaleDateString()}</li>
              ))}
            </ul>
          ) : (
            <p>You have no past bookings.</p>
          )}
        </section>
        <section>
          <h2 className="text-xl font-semibold">Favorite Providers</h2>
          {dashboardData.favoriteProviders.length > 0 ? (
            <ul>
              {dashboardData.favoriteProviders.map(provider => (
                <li key={provider.id}>{provider.name}</li>
              ))}
            </ul>
          ) : (
            <p>You have no favorite providers.</p>
          )}
        </section>
    </div>
  );
}
