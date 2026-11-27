
'use server';

import { getDb } from '@/lib/firebase-server';
import { Booking } from '@/lib/types';
import { serializeFirestoreTimestamps } from '@/lib/utils';
import { getAuthenticatedUser } from '@/lib/auth-server'; // Import the secure function
import { DocumentSnapshot } from 'firebase-admin/firestore';

export async function getBookingById(bookingId: string): Promise<Booking | null> {
    const currentUserId = await getAuthenticatedUser();
    if (!currentUserId) {
        throw new Error('User is not authenticated.');
    }

    const db = await getDb();
    const bookingRef = db.collection('bookings').doc(bookingId);
    let doc: DocumentSnapshot;

    try {
        doc = await bookingRef.get();
    } catch (error) {
        console.error('Error fetching booking:', error);
        throw new Error('Could not fetch booking data.');
    }

    if (!doc.exists) {
        console.warn(`No booking found with id: ${bookingId}`);
        return null;
    }

    const bookingData = doc.data() as Booking;

    if (!bookingData.clientId || !bookingData.providerId) {
        console.error(`Booking ${bookingId} has invalid data structure`);
        throw new Error('Invalid booking data.');
    }

    // Security Check: Ensure the authenticated user is part of the booking
    if (bookingData.clientId !== currentUserId && bookingData.providerId !== currentUserId) {
        throw new Error('User is not authorized to view this booking.');
    }

    return serializeFirestoreTimestamps({ ...bookingData, id: doc.id }) as Booking;
}
