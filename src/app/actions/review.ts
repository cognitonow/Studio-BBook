'use server';

import { getDb } from '@/lib/firebase-server';
import { Review } from '@/lib/types';
import * as admin from 'firebase-admin';

export async function getReviews(providerId: string): Promise<Review[]> {
    if (!providerId) {
        throw new Error('Provider ID is required to fetch reviews.');
    }

    console.log(`Fetching reviews for provider: ${providerId} from top-level reviews collection.`);

    const db = await getDb();
    const reviewsRef = db.collection('reviews');

    try {
        const query = reviewsRef.where('providerId', '==', providerId).orderBy('createdAt', 'desc').limit(50);
        const snapshot = await query.get();

        if (snapshot.empty) {
            console.log('No reviews found for this provider in top-level reviews collection.');
            return [];
        }

        console.log(`Found ${snapshot.docs.length} reviews.`);

        return snapshot.docs.map((doc: admin.firestore.QueryDocumentSnapshot) => {
            const data = doc.data();
            // Handle both Timestamp and string formats for createdAt
            const createdAt = data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : data.createdAt;

            return {
                id: doc.id,
                providerId: data.providerId,
                bookingId: data.bookingId,
                clientId: data.clientId,
                author: data.author || 'Anonymous',
                rating: data.rating || 0,
                comment: data.comment || '',
                createdAt: createdAt || new Date().toISOString(),
            } as Review;
        });

    } catch (error) {
        console.error(`Error fetching reviews for provider ${providerId}:`, error);
        if ((error as Error).message.includes('requires an index')) {
            console.error("This query requires a composite index. Please create it in the Firebase console using the link in the error message.");
        }
        throw new Error('Failed to fetch reviews.');
    }
}

export async function createReview(reviewData: Omit<Review, 'id' | 'createdAt'>): Promise<Review> {
    const db = await getDb();
    const providerRef = db.collection('providers').doc(reviewData.providerId);
    const reviewRef = db.collection('reviews').doc();

    const newReview: Omit<Review, 'createdAt'> & { createdAt: Date } = {
        ...reviewData,
        id: reviewRef.id,
        createdAt: new Date(), // Store as a proper Date object, which Firestore converts to a Timestamp
    };

    try {
        await db.runTransaction(async (transaction: admin.firestore.Transaction) => {
            const providerDoc = await transaction.get(providerRef);
            if (!providerDoc.exists) {
                throw new Error("Provider not found");
            }

            // 1. Create the new review
            transaction.set(reviewRef, newReview);

            // 2. Update the provider's rating
            const providerData = providerDoc.data()!;
            const currentRating = providerData.rating || 0;
            const reviewCount = providerData.reviewCount || 0;

            const newReviewCount = reviewCount + 1;
            const newRating = (currentRating * reviewCount + newReview.rating) / newReviewCount;

            transaction.update(providerRef, {
                rating: newRating,
                reviewCount: newReviewCount,
            });
        });

        console.log('Review created and provider rating updated successfully.');
        // We need to convert the date to an ISO string for the return type
        return {
            ...newReview,
            createdAt: newReview.createdAt.toISOString(),
        };
    } catch (error) {
        console.error('Failed to create review and update provider rating:', error);
        throw new Error('Failed to submit review.');
    }
}
