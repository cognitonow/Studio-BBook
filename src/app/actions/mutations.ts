
'use server';

import { getDb } from '@/lib/firebase-server';
import {Booking, Review, Service} from '@/lib/types';
import { getAuthenticatedUser } from '@/lib/auth-server';
import { getCurrentUser } from '@/app/actions/user';

export async function createBooking(bookingDetails: Omit<Booking, 'id' | 'createdAt' | 'status'>): Promise<Booking> {
  const timestamp = new Date().toISOString();
  const newBookingData = {
    ...bookingDetails,
    status: 'pending' as const,
    createdAt: timestamp,
  };

  const db = await getDb();
  const bookingRef = await db.collection('bookings').add(newBookingData);

  return {
    id: bookingRef.id,
    ...newBookingData,
  } as Booking;
}

export async function addReview(review: Omit<Review, 'id' | 'createdAt' | 'userId' | 'userName'>, userId: string, userName: string): Promise<Review> {
  const reviewWithTimestamp = {
    ...review,
    userId,
    userName,
    createdAt: new Date().toISOString(),
  };
  const db = await getDb();
  const reviewRef = await db.collection('reviews').add(reviewWithTimestamp);
  const newReview = {id: reviewRef.id, ...reviewWithTimestamp};
  return newReview as Review;
}

export async function confirmBooking(bookingId: string): Promise<void> {
  const db = await getDb();
  await db.collection('bookings').doc(bookingId).update({status: 'confirmed'});
}

export async function cancelBooking(bookingId: string): Promise<void> {
  const db = await getDb();
  await db.collection('bookings').doc(bookingId).update({status: 'cancelled'});
}

export async function addService(service: Omit<Service, 'id'>): Promise<Service> {
  const db = await getDb();
  const serviceRef = await db.collection('services').add(service);
  return {id: serviceRef.id, ...service} as Service;
}

export async function updateService(providerId: string, serviceId: string, service: Partial<Service>): Promise<void> {
  const db = await getDb();
  await db.collection('providers').doc(providerId).collection('services').doc(serviceId).update(service);
}

export async function deleteService(providerId: string, serviceId: string): Promise<void> {
    const db = await getDb();
    await db.collection('providers').doc(providerId).collection('services').doc(serviceId).delete();
}

export async function createReview(review: Omit<Review, 'id' | 'createdAt' | 'userId' | 'userName'>): Promise<Review> {
  const user = await getCurrentUser();
  if (!user) {
    throw new Error('User not found.');
  }
  return addReview(review, user.uid, user.name);
}
