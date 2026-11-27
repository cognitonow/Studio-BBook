'use server';

import { getDb } from '@/lib/firebase-server';

/**
 * A server action to test the Firestore Admin SDK connection.
 * It lists all root collections in the database and returns the project ID.
 */
export async function testAdminConnection(): Promise<{ success: boolean; message: string; collections?: string[]; projectId?: string }> {
  try {
    console.log('Testing Admin SDK: Awaiting initialization...');
    const db = await getDb();
    console.log('Testing Admin SDK: Initialization complete. Listing collections...');

    const collections = await db.listCollections();
    const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || process.env.GCLOUD_PROJECT || '[Not Set]';

    if (collections.length === 0) {
      return {
        success: true,
        message: 'Connection to Firestore was successful, but no collections were found. The database appears to be empty.',
        collections: [],
        projectId: projectId,
      };
    }

    const collectionIds = collections.map((col) => col.id);
    console.log('Found collections:', collectionIds);

    return {
      success: true,
      message: 'Successfully connected to Firestore and listed collections.',
      collections: collectionIds,
      projectId: projectId,
    };
  } catch (error) {
    console.error('Error testing Firestore Admin SDK connection:', error);
    const message = error instanceof Error ? error.message : 'An unknown error occurred';
    return {
      success: false,
      message: `Failed to connect to Firestore. Error: ${message}`,
    };
  }
}
