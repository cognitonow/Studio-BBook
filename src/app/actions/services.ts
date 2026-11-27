'use server';

import { getDb } from '@/lib/firebase-server';
import {Service} from '@/lib/types';
import {serializeFirestoreTimestamps} from '@/lib/utils';
import type {QueryDocumentSnapshot} from 'firebase-admin/firestore';

export async function getServicesForProvider(providerId: string): Promise<Service[]> {
  const db = await getDb();
  const servicesRef = db.collection('providers').doc(providerId).collection('services');
  const snapshot = await servicesRef.get();
  return snapshot.docs.map((doc: QueryDocumentSnapshot) => serializeFirestoreTimestamps({id: doc.id, ...doc.data()}) as Service);
}
