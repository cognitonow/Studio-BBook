'use client';

import {Tabs, TabsContent, TabsList, TabsTrigger} from '@/components/ui/tabs';
import {Card, CardContent, CardDescription, CardHeader, CardTitle} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {Button} from '@/components/ui/button';
import Link from 'next/link';
import {getServicesByIds} from '@/lib/data';
import {addReview} from '@/app/actions/mutations';
import {useState, useMemo, useEffect} from 'react';
import type {Booking, Provider} from '@/lib/types';
import {CreditCard, Star, Send} from 'lucide-react';
import {StatusBadge} from '@/components/status-badge';
import {Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription, DialogClose} from '@/components/ui/dialog';
import {Label} from '@/components/ui/label';
import {Textarea} from '@/components/ui/textarea';
import {cn} from '@/lib/utils';
import {useToast} from '@/hooks/use-toast';
import {useUserStore} from '@/hooks/use-user-store';
import { getProviders } from '@/app/actions/providers';

function ReviewDialog({booking, onReviewSubmit}: { booking: Booking, onReviewSubmit: () => void }) {
  const [reviewRating, setReviewRating] = useState(0);
  const [reviewComment, setReviewComment] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const {toast} = useToast();
  const {user} = useUserStore();
  const [providerMap, setProviderMap] = useState<Map<string, Provider>>(new Map());

  useEffect(() => {
    async function fetchProviders() {
      const providers = await getProviders();
      const newProviderMap = new Map<string, Provider>();
      for (const provider of providers) {
        newProviderMap.set(provider.id, provider);
      }
      setProviderMap(newProviderMap);
    }

    fetchProviders();
  }, []);

  const handleRatingClick = (i: number) => {
    setReviewRating(i);
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (reviewRating === 0 || !reviewComment.trim() || !user) return;

    await addReview({bookingId: booking.id, rating: reviewRating, comment: reviewComment, providerId: booking.providerId, clientId: user.uid, author: 'Anonymous'}, user.uid, 'Anonymous');

    toast({
      title: 'Review Submitted!',
      description: 'Thank you for your feedback.',
    });

    setReviewRating(0);
    setReviewComment('');
    setIsOpen(false);
    onReviewSubmit();
  };

  const providerName = providerMap.get(booking.providerId)?.name || 'the provider';

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <Star className="mr-2 h-4 w-4" />
            Leave a Review
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Leave a review for {providerName}</DialogTitle>
          <DialogDescription>
            Your feedback helps other users and allows the provider to improve.
          </DialogDescription>
        </DialogHeader>
        <form className="space-y-4" onSubmit={handleSubmitReview}>
          <div className="space-y-2">
            <Label>Rating</Label>
            <div className="flex items-center gap-1">
              {[...Array(5)].map((_, i) => (
                <Button
                  key={`star-${i}`}
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="text-muted-foreground hover:text-primary"
                  onClick={() => handleRatingClick(i + 1)}
                >
                  <Star className={cn('w-6 h-6', i < reviewRating && 'text-primary fill-primary')} />
                </Button>
              ))}
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="feedback-comment">Comment</Label>
            <Textarea
              id="feedback-comment"
              placeholder="Tell us about your experience..."
              rows={4}
              value={reviewComment}
              onChange={(e) => setReviewComment(e.target.value)}
            />
          </div>
          <DialogClose asChild>
            <Button type="submit" disabled={reviewRating === 0 || !reviewComment.trim()}>
              <Send className="mr-2 h-4 w-4" />
              Submit Feedback
            </Button>
          </DialogClose>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function BookingRow({
    booking,
    providerMap,
    renderActions
}: {
    booking: Booking;
    providerMap: Map<string, Provider>;
    renderActions: (booking: Booking) => JSX.Element;
}) {
    const [serviceNames, setServiceNames] = useState<string>('');

    useEffect(() => {
        async function fetchServices() {
            const services = await getServicesByIds([booking.serviceId]);
            setServiceNames(services.map(s => s.name).join(', '));
        }

        fetchServices();
    }, [booking.serviceId]);

    return (
        <TableRow>
            <TableCell className="font-medium">{providerMap.get(booking.providerId)?.name}</TableCell>
            <TableCell>{serviceNames}</TableCell>
            <TableCell>{new Date(booking.startTime).toLocaleDateString()}</TableCell>
            <TableCell>
                <StatusBadge status={booking.status} />
            </TableCell>
            <TableCell className="text-right">{renderActions(booking)}</TableCell>
        </TableRow>
    );
}

interface BookingsPageClientProps {
    initialBookings: {
        upcoming: Booking[];
        past: Booking[];
    };
}

export function BookingsPageClient({initialBookings}: BookingsPageClientProps) {
  const {user} = useUserStore();
  const [providerMap, setProviderMap] = useState<Map<string, Provider>>(new Map());

  useEffect(() => {
    async function fetchProviders() {
        const providers = await getProviders();
        const newProviderMap = new Map<string, Provider>();
        for (const provider of providers) {
            newProviderMap.set(provider.id, provider);
        }
        setProviderMap(newProviderMap);
    }

    fetchProviders();
  }, []);

  const userBookings = useMemo(() => {
    if (!user) {
      return {upcoming: [], past: []};
    }
    return initialBookings;
  }, [user, initialBookings]);

  const handleReviewSubmit = () => {
    // In a real app, you would re-fetch or optimistically update the UI.
  };

  const renderUpcomingBookingActions = (booking: Booking) => {
    // Corrected status values to be all lowercase
    switch (booking.status) {
      case 'pending':
        return (
          <Button size="sm" asChild>
            <Link href={`/booking/manage/${booking.id}`}>
              <CreditCard className="mr-2 h-4 w-4" />
                        Make Payment
            </Link>
          </Button>
        );
      case 'confirmed':
        return (
          <Button variant="outline" size="sm" asChild>
            <Link href={`/booking/manage/${booking.id}`}>View</Link>
          </Button>
        );
      default:
        return (
          <Button variant="outline" size="sm" asChild>
            <Link href={`/booking/manage/${booking.id}`}>Manage</Link>
          </Button>
        );
    }
  };

  const renderPastBookingActions = (booking: Booking) => {
    // Corrected status check and removed check for non-existent reviewId
    if (booking.status === 'completed') {
      return <ReviewDialog booking={booking} onReviewSubmit={handleReviewSubmit} />;
    }

    return (
      <Button variant="secondary" size="sm" asChild>
        <Link href={`/booking/manage/${booking.id}`}>View Details</Link>
      </Button>
    );
  };

  return (
    <div className="container mx-auto max-w-4xl space-y-8 px-4 py-8">
      <h2 className="text-3xl font-bold tracking-tight">My Bookings</h2>
      <Tabs defaultValue="upcoming">
        <TabsList>
          <TabsTrigger value="upcoming">Upcoming</TabsTrigger>
          <TabsTrigger value="past">Past</TabsTrigger>
        </TabsList>
        <TabsContent value="upcoming">
          <Card>
            <CardHeader>
              <CardTitle>Upcoming Appointments</CardTitle>
              <CardDescription>Here are your requested and confirmed future bookings.</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Provider</TableHead>
                    <TableHead>Service(s)</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {userBookings.upcoming.length > 0 ? userBookings.upcoming.map((booking) => (
                    <BookingRow
                        key={booking.id}
                        booking={booking}
                        providerMap={providerMap}
                        renderActions={renderUpcomingBookingActions}
                    />
                  )) : (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center h-24">You have no upcoming appointments.</TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="past">
          <Card>
            <CardHeader>
              <CardTitle>Past Appointments</CardTitle>
              <CardDescription>Review your past services and providers.</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Provider</TableHead>
                    <TableHead>Service(s)</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {userBookings.past.length > 0 ? userBookings.past.map((booking) => (
                    <BookingRow
                        key={booking.id}
                        booking={booking}
                        providerMap={providerMap}
                        renderActions={renderPastBookingActions}
                    />
                  )) : (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center h-24">You have no past appointments.</TableCell>
                    </TableRow>
                   )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
