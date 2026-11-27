
'use server';

import { Provider, Location } from "@/lib/types";
import { getDb } from "@/lib/firebase-server";

export async function getExploreQueueProviders(excludeIds: string[]): Promise<Provider[]> {
    try {
        const allProviders = await getProviders();
        if (excludeIds && excludeIds.length > 0) {
            return allProviders.filter(provider => !excludeIds.includes(provider.id));
        }
        return allProviders;
    } catch (error) {
        console.error("Error fetching explore queue providers:", error);
        return [];
    }
}

export async function getProviders(): Promise<Provider[]> {
    try {
        const db = await getDb();
        const providersSnapshot = await db.collection("providers").get();
        const providers = providersSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Provider[];
        return providers;
    } catch (error) {
        console.error("Error fetching providers:", error);
        return [];
    }
}

export async function getProvider(providerId: string): Promise<Provider | null> {
    try {
        const db = await getDb();
        const providerDoc = await db.collection("providers").doc(providerId).get();
        if (!providerDoc.exists) {
            return null;
        }
        return { id: providerDoc.id, ...providerDoc.data() } as Provider;
    } catch (error) {
        console.error(`Error fetching provider with id: ${providerId}`, error);
        return null;
    }
}

export async function getProviderByUserId(userId: string): Promise<Provider | null> {
    try {
        const db = await getDb();
        const providersSnapshot = await db.collection("providers").where("userId", "==", userId).limit(1).get();
        if (providersSnapshot.empty) {
            return null;
        }
        const providerDoc = providersSnapshot.docs[0];
        return { id: providerDoc.id, ...providerDoc.data() } as Provider;
    } catch (error) {
        console.error(`Error fetching provider with user id: ${userId}`, error);
        return null;
    }
}

export async function updateProvider(providerId: string, updates: Partial<Provider>): Promise<Provider | null> {
    try {
        const db = await getDb();
        const providerRef = db.collection("providers").doc(providerId);
        await providerRef.update(updates);
        const updatedDoc = await providerRef.get();
        if (!updatedDoc.exists) {
            return null;
        }
        return { id: updatedDoc.id, ...updatedDoc.data() } as Provider;
    } catch (error) {
        console.error(`Error updating provider ${providerId}:`, error);
        return null;
    }
}

export async function searchProviders(searchTerm: string): Promise<Provider[]> {
    try {
        const db = await getDb();
        const providersSnapshot = await db.collection("providers").get();
        const providers = providersSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Provider[];

        if (!searchTerm) {
            return providers;
        }

        const lowercasedSearchTerm = searchTerm.toLowerCase();
        return providers.filter((p: Provider) => 
            p.name.toLowerCase().includes(lowercasedSearchTerm) ||
            p.specialties.some((s: string) => s.toLowerCase().includes(lowercasedSearchTerm)) ||
            p.locations.some((l: Location) => 
                l.address.toLowerCase().includes(lowercasedSearchTerm) ||
                l.city.toLowerCase().includes(lowercasedSearchTerm) ||
                l.state.toLowerCase().includes(lowercasedSearchTerm)
            )
        );
    } catch (error) {
        console.error("Error searching providers:", error);
        return [];
    }
}

export async function getFavouriteProviders(userId: string): Promise<Provider[]> {
    try {
        const db = await getDb();
        const userDoc = await db.collection('users').doc(userId).get();

        if (!userDoc.exists) {
            console.log('No such user!');
            return [];
        }

        const userData = userDoc.data();
        const favouriteProviderIds = userData?.favouriteProviders || [];

        if (favouriteProviderIds.length === 0) {
            return [];
        }

        const providers: Provider[] = [];
        for (const providerId of favouriteProviderIds) {
            const providerDoc = await db.collection('providers').doc(providerId).get();
            if (providerDoc.exists) {
                providers.push({ id: providerDoc.id, ...providerDoc.data() } as Provider);
            }
        }

        return providers;
    } catch (error) {
        console.error("Error fetching favourite providers:", error);
        return [];
    }
}

export async function getBookingHistoryForProvider(providerId: string): Promise<any[]> {
    try {
        const db = await getDb();
        const bookingsSnapshot = await db.collection('bookings').where('providerId', '==', providerId).get();
        const bookings = bookingsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        return bookings;
    } catch (error) {
        console.error("Error fetching booking history:", error);
        return [];
    }
}
