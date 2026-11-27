'use client';

import {Card, CardContent, CardDescription, CardHeader, CardTitle} from '@/components/ui/card';
import {Avatar, AvatarFallback, AvatarImage} from '@/components/ui/avatar';
import {Table, TableBody, TableCell, TableHead, TableHeader, TableRow} from '@/components/ui/table';
import {User, Star, Repeat, DollarSign} from 'lucide-react';
import {format} from 'date-fns';
import {getClientHistoryByName, getServicesByIds} from '@/lib/data';
import {getReviews} from '@/app/actions/review';
import {StatusBadge} from '../status-badge';
import {useEffect, useState} from 'react';
import type {Booking, Service} from '@/lib/types';

interface ClientDetailsProps {
    clientName: string;
}

export function ClientDetails({clientName}: ClientDetailsProps) {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [services, setServices] = useState<Map<string, Service>>(new Map());
  const [stats, setStats] = useState({
    rating: 0,
    totalBookings: 0,
    averageSpend: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const clientBookings = await getClientHistoryByName(clientName);

        if (clientBookings.length > 0) {
          const providerId = clientBookings[0].providerId;
          const allReviews = await getReviews(providerId);
          const clientBookingIds = new Set(clientBookings.map((b) => b.id));
          const clientReviews = allReviews.filter((r) => r.bookingId && clientBookingIds.has(r.bookingId));

          const totalRating = clientReviews.reduce((acc, review) => acc + review.rating, 0);
          const averageRating = clientReviews.length > 0 ? totalRating / clientReviews.length : 0;

          const totalSpend = clientBookings.reduce((acc, booking) => acc + booking.totalPrice, 0);
          const averageSpend = clientBookings.length > 0 ? totalSpend / clientBookings.length : 0;

          const serviceIds = [...new Set(clientBookings.map((b) => b.serviceId))];
          const fetchedServices = await getServicesByIds(serviceIds);
          const servicesMap = new Map(fetchedServices.map((s) => [s.id, s]));

          setBookings(clientBookings);
          setServices(servicesMap);
          setStats({
            rating: averageRating,
            totalBookings: clientBookings.length,
            averageSpend: averageSpend,
          });
        }
      } catch (error) {
        console.error('Failed to fetch client details:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [clientName]);

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-3">
            <User className="w-6 h-6 text-primary" />
            <span>Client Snapshot</span>
          </CardTitle>
          <CardDescription>Loading client details...</CardDescription>
        </CardHeader>
        <CardContent>
          <p>Loading...</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-3">
          <User className="w-6 h-6 text-primary" />
          <span>Client Snapshot</span>
        </CardTitle>
        <CardDescription>A quick overview of {clientName}&apos;s history with you.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex items-center gap-4">
          <Avatar className="w-16 h-16">
            <AvatarImage src="https://placehold.co/100x100.png" alt={clientName}/>
            <AvatarFallback>{clientName.charAt(0)}</AvatarFallback>
          </Avatar>
          <div className="grid gap-2 text-sm">
            <div className="flex items-center gap-2">
              <Star className="w-4 h-4 text-muted-foreground"/>
              <span className="font-semibold">{stats.rating.toFixed(1)}</span>
              <span className="text-muted-foreground">Client Rating</span>
            </div>
            <div className="flex items-center gap-2">
              <Repeat className="w-4 h-4 text-muted-foreground"/>
              <span className="font-semibold">{stats.totalBookings}</span>
              <span className="text-muted-foreground">Total Bookings</span>
            </div>
            <div className="flex items-center gap-2">
              <DollarSign className="w-4 h-4 text-muted-foreground"/>
              <span className="font-semibold">${stats.averageSpend.toFixed(2)}</span>
              <span className="text-muted-foreground">Average Spend</span>
            </div>
          </div>
        </div>
        <div>
          <h4 className="font-semibold mb-2">Previous Bookings</h4>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Service(s)</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {bookings.length > 0 ? bookings.map((booking) => (
                <TableRow key={booking.id}>
                  <TableCell className="font-medium">{services.get(booking.serviceId)?.name || 'Unknown Service'}</TableCell>
                  <TableCell>{format(new Date(booking.startTime), 'dd MMM yyyy')}</TableCell>
                  <TableCell><StatusBadge status={booking.status} view="provider" /></TableCell>
                </TableRow>
              )) : (
                        <TableRow>
                          <TableCell colSpan={3} className="text-center">No previous bookings found.</TableCell>
                        </TableRow>
                    )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
