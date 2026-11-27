"use server";

import { getDb } from '@/lib/firebase-server';
import { getUser } from '@/lib/get-user-server';
import { Notification } from '@/lib/types';
import type { QueryDocumentSnapshot } from 'firebase-admin/firestore';

export async function getNotifications(): Promise<Notification[]> {
    const user = await getUser();
    if (!user) {
        return [];
    }

    const db = await getDb();
    const notificationsRef = db.collection(`users/${user.uid}/notifications`);
    
    try {
        const snapshot = await notificationsRef.orderBy('createdAt', 'desc').limit(20).get();
        
        if (snapshot.empty) {
            return [];
        }
        
        return snapshot.docs.map(doc => mapDocumentToNotification(doc));

    } catch (error) {
        console.error("Error fetching notifications:", error);
        throw new Error("Could not fetch notifications.");
    }
}

function mapDocumentToNotification(doc: QueryDocumentSnapshot): Notification {
    const data = doc.data();
    return {
        id: doc.id,
        ...data,
        createdAt: data.createdAt.toDate().toISOString(),
    } as Notification;
}
