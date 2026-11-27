'use server';

import { getDb, getAdminAuth } from '@/lib/firebase-server';
import type { Provider } from '@/lib/types';

export async function createProviderProfile(userId: string, providerData: Omit<Provider, 'id' | 'userId'>): Promise<Provider> {
  // Server-side validation
  if (!providerData.name || !Array.isArray(providerData.locations) || providerData.locations.length === 0 || !providerData.services?.length || !providerData.bio) {
    throw new Error('Missing required provider fields.');
  }

  const db = await getDb();
  const providerRef = db.collection('providers').doc(); // Create a new document with a generated ID

  const newProvider: Provider = {
    id: providerRef.id,
    userId: userId, 
    ...providerData,
    isFeatured: false,
    rating: 0,
    reviewCount: 0,
  } as Provider;

  await providerRef.set(newProvider);

  // Update the user's role and onboarding status
  const userRef = db.collection('users').doc(userId);
  await userRef.update({ 
    role: 'provider',
    onboardingCompleted: true
  });
  
  const auth = await getAdminAuth();
  await auth.setCustomUserClaims(userId, { role: 'provider' });

  return newProvider;
}
