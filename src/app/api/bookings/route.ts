import { NextRequest, NextResponse } from 'next/server';
import { getDb, getAdminAuth } from '@/lib/firebase-server';
import { FieldValue, Transaction, Timestamp } from 'firebase-admin/firestore';
import { z } from 'zod';

const bookingSchema = z.object({
    providerId: z.string().min(1, 'Provider ID is required.'),
    serviceId: z.string().min(1, 'Service ID is required.'),
    bookingTime: z.string().datetime({ message: 'Invalid ISO date format for booking time.' }),
});

interface Service {
    id: string;
    name: string;
    description: string;
    price: number;
    duration: number;
}

interface ProviderData {
    bio: string;
    name: string;
    profilePictureUrl: string;
    services?: Service[];
    userId: string;
    website: string;
}

interface BookingDocument {
  userId: string;
  providerId: string;
  serviceId: string;
  bookingTime: Timestamp;
  duration: number;
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed';
  createdAt: Timestamp;
  updatedAt: Timestamp;
}


const BOOKING_BUFFER_MINUTES = 30;

export async function POST(req: NextRequest) {
    const token = req.headers.get('authorization')?.split('Bearer ')[1];
    if (!token) {
        return NextResponse.json({ error: 'Unauthorized: No authentication token provided.' }, { status: 401 });
    }

    const auth = await getAdminAuth();
    const db = await getDb();

    let userId: string;
    try {
        const decodedToken = await auth.verifyIdToken(token);
        userId = decodedToken.uid;
    } catch (error) {
        console.error('Error verifying auth token:', error);
        return NextResponse.json({ error: 'Unauthorized: Invalid authentication token.' }, { status: 401 });
    }

    try {
        const body = await req.json();
        const validationResult = bookingSchema.safeParse(body);
        if (!validationResult.success) {
            return NextResponse.json({ error: 'Invalid request body.', details: validationResult.error.flatten() }, { status: 400 });
        }

        const { providerId, serviceId, bookingTime } = validationResult.data;

        const newStart = new Date(bookingTime);
        if (isNaN(newStart.getTime())) {
            return NextResponse.json({ error: 'Invalid date format for bookingTime.' }, { status: 400 });
        }

        const bufferDate = new Date(Date.now() + BOOKING_BUFFER_MINUTES * 60000);
        if (newStart < bufferDate) {
            return NextResponse.json({ error: `Booking time must be at least ${BOOKING_BUFFER_MINUTES} minutes in the future.` }, { status: 400 });
        }

        const bookingRef = await db.runTransaction(async (transaction: Transaction) => {
            const providerRef = db.collection('providers').doc(providerId);
            const providerDoc = await transaction.get(providerRef);

            if (!providerDoc.exists) {
                throw new Error('Provider not found.');
            }

            const providerData = providerDoc.data() as ProviderData;
            const service = providerData?.services?.find((s: Service) => s.id === serviceId);

            if (!service) {
                throw new Error('Service not found for this provider.');
            }

            const serviceDuration = service.duration || 60;
            const newEnd = new Date(newStart.getTime() + serviceDuration * 60000);

            const bookingsQuery = db.collection('bookings')
                .where('providerId', '==', providerId)
                .where('status', 'in', ['pending', 'confirmed']);

            const querySnapshot = await transaction.get(bookingsQuery);

            for (const doc of querySnapshot.docs) {
                const existingBooking = doc.data() as BookingDocument;
                const existingStart = existingBooking.bookingTime.toDate();
                
                let existingDuration = existingBooking.duration;
                if (!existingDuration) {
                    const originalService = providerData?.services?.find((s: Service) => s.id === existingBooking.serviceId);
                    existingDuration = originalService?.duration || 120; // Default to 120 if lookup fails
                }

                const existingEnd = new Date(existingStart.getTime() + existingDuration * 60000);

                if (existingStart < newEnd && existingEnd > newStart) {
                    throw new Error('The selected time slot is no longer available.');
                }
            }
            
            const newBookingRef = db.collection('bookings').doc();
            const newBookingData = {
                userId,
                providerId,
                serviceId,
                bookingTime: newStart,
                duration: serviceDuration,
                status: 'pending', // Set initial status to pending
                createdAt: FieldValue.serverTimestamp(),
                updatedAt: FieldValue.serverTimestamp(),
            };

            transaction.set(newBookingRef, newBookingData);

            return newBookingRef;
        });

        const newBookingDoc = await bookingRef.get();
        const createdBooking = newBookingDoc.data() as BookingDocument | undefined;

        if (!createdBooking) {
            throw new Error('Failed to retrieve created booking.');
        }

        return NextResponse.json({
            bookingId: newBookingDoc.id,
            userId: createdBooking.userId,
            providerId: createdBooking.providerId,
            serviceId: createdBooking.serviceId,
            status: createdBooking.status,
            bookingTime: createdBooking.bookingTime.toDate().toISOString(),
            createdAt: createdBooking.createdAt.toDate().toISOString(),
        });

    } catch (error: any) {
        console.error('Error creating booking:', error);

        if (error.message === 'Provider not found.' || error.message === 'Service not found for this provider.') {
             return NextResponse.json({ error: error.message }, { status: 404 });
        }
        if (error.message === 'The selected time slot is no longer available.') {
             return NextResponse.json({ error: error.message }, { status: 409 });
        }

        return NextResponse.json({ error: 'An internal server error occurred.' }, { status: 500 });
    }
}
