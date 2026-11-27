
import * as dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

import { faker } from '@faker-js/faker';
import * as admin from 'firebase-admin';
import { getFirestore, CollectionReference, DocumentData } from 'firebase-admin/firestore';

// Initialize Firebase Admin SDK
if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.applicationDefault(),
    projectId: 'beauty-book-14zko',
  });
}

const db = getFirestore();

const USER_COUNT = 20;
const PROVIDER_COUNT = 15;
const BOOKINGS_PER_PROVIDER = 10;
const SPECIALTIES = [
  'Hair Styling', 'Nail Art', 'Makeup Artistry', 'Skincare', 'Massage Therapy',
  'Eyelash Extensions', 'Eyebrow Shaping', 'Waxing', 'Facials', 'Acupuncture'
];
const DUBLIN_LOCATIONS = [
    'Dublin 1', 'Dublin 2', 'Dublin 3', 'Dublin 4', 'Dublin 5', 'Dublin 6', 'Dublin 6W',
    'Dublin 7', 'Dublin 8', 'Dublin 9', 'Dublin 10', 'Dublin 11', 'Dublin 12', 'Dublin 13',
    'Dublin 14', 'Dublin 15', 'Dublin 16', 'Dublin 17', 'Dublin 18', 'Dublin 20', 'Dublin 22',
    'Dublin 24', 'Blackrock', 'Dún Laoghaire', 'Stillorgan', 'Malahide'
];

// --- Type Definitions ---
interface User {
  id: string;
  name: string;
  email: string;
  role: 'user' | 'provider';
  createdAt: string;
  profilePictureUrl?: string;
  onboardingCompleted: boolean;
  favouriteProviders?: string[];
}

interface AppLocation {
  lat: number;
  lng: number;
  address: string;
  city: string;
  state: string;
}

interface Provider {
  id: string;
  userId: string;
  name: string;
  bio: string;
  specialties: string[];
  services: Service[];
  reviewCount: number;
  rating: number;
  profilePictureUrl: string;
  website: string;
  isPublic: boolean;
  locations: AppLocation[];
  [key: string]: any;
}

interface Service {
  id: string;
  name: string;
  description: string;
  price: number;
  duration: number;
  [key: string]: any;
}

interface Booking {
  id: string;
  providerId: string;
  clientId: string;
  serviceId: string;
  startTime: string;
  endTime: string;
  status: 'confirmed' | 'cancelled' | 'completed' | 'pending';
  totalPrice: number;
  createdAt: string;
}

interface Review {
  id: string;
  providerId: string;
  clientId: string;
  bookingId: string;
  rating: number;
  comment: string;
  createdAt: string;
  author: string;
  [key: string]: any;
}

interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  text: string;
  isRead: boolean;
  createdAt: string;
}

interface Conversation {
  id: string;
  participants: string[];
  lastMessage: Message | null;
  unreadCount: number;
}

// --- Helper Functions ---

const deleteCollection = async (collectionRef: CollectionReference<DocumentData>, batchSize: number) => {
  const query = collectionRef.orderBy('__name__').limit(batchSize);
  return new Promise<void>((resolve, reject) => {
    deleteQueryBatch(query, resolve).catch(reject);
  });
};

const deleteQueryBatch = async (query: admin.firestore.Query<DocumentData>, resolve: () => void) => {
  const snapshot = await query.get();
  if (snapshot.size === 0) {
    resolve();
    return;
  }
  const batch = db.batch();
  snapshot.docs.forEach((doc) => {
    batch.delete(doc.ref);
  });
  await batch.commit();
  process.nextTick(() => {
    deleteQueryBatch(query, resolve);
  });
};

// --- Main Seeding Function ---

const seedDatabase = async () => {
  console.log('Starting database seed...');

  // --- 1. Safety Check ---
  if (process.env.NODE_ENV === 'production' && process.env.FORCE_DELETE !== 'true') {
    console.error('[Safety Check Failed] Not in a dev environment. Seeding aborted. To override, set FORCE_DELETE=true.');
    return;
  }

  // --- 2. Clear Existing Data ---
  console.log('Clearing existing data...');
  const collections = await db.listCollections();
  for (const collection of collections) {
    console.log(`Deleting collection: ${collection.id}`);
    await deleteCollection(collection, 500);
  }
  console.log('Finished clearing data.');

  // --- 3. Generate Users & Providers ---
  console.log('Generating users and providers...');
  const users: User[] = [];
  const providers: Provider[] = [];
  let userBatch = db.batch();
  let providerBatch = db.batch();
  let userCount = 0;

  for (let i = 0; i < USER_COUNT; i++) {
    const userId = faker.string.uuid();
    const user: User = {
      id: userId,
      name: faker.person.fullName(),
      email: faker.internet.email(),
      role: 'user',
      createdAt: faker.date.past().toISOString(),
      profilePictureUrl: faker.image.avatar(),
      onboardingCompleted: true,
      favouriteProviders: [],
    };
    users.push(user);
    userBatch.set(db.collection('users').doc(userId), user);
    userCount++;
  }

  for (let i = 0; i < PROVIDER_COUNT; i++) {
    const userId = faker.string.uuid();
    const providerUser: User = {
      id: userId,
      name: faker.person.fullName(),
      email: faker.internet.email(),
      role: 'provider',
      createdAt: faker.date.past().toISOString(),
      profilePictureUrl: faker.image.avatar(),
      onboardingCompleted: true,
    };
    users.push(providerUser);
    userBatch.set(db.collection('users').doc(userId), providerUser);
    userCount++;

    const provider: Provider = {
      id: faker.string.uuid(),
      userId: userId,
      name: faker.company.name(),
      bio: faker.lorem.paragraph(),
      specialties: faker.helpers.arrayElements(SPECIALTIES, { min: 1, max: 3 }),
      services: Array.from({ length: faker.number.int({ min: 2, max: 8 }) }, () => ({
        id: faker.string.uuid(),
        name: faker.commerce.productName(),
        description: faker.lorem.sentence(),
        price: faker.number.int({ min: 20, max: 300 }),
        duration: faker.helpers.arrayElement([30, 60, 90, 120]),
      })),
      reviewCount: 0, // Initial value
      rating: 0, // Initial value
      profilePictureUrl: faker.image.url(),
      portfolio: Array.from({ length: faker.number.int({ min: 3, max: 7 }) }, () => ({
        imageUrl: faker.image.url(),
        caption: faker.lorem.sentence(),
      })),
      website: faker.internet.url(),
      isPublic: true,
      locations: faker.helpers.arrayElements(DUBLIN_LOCATIONS, { min: 1, max: 2 }).map(city => ({
        city: city,
        state: 'Dublin',
        address: faker.location.streetAddress(false),
        lat: faker.location.latitude({ min: 53.2, max: 53.4 }),
        lng: faker.location.longitude({ min: -6.4, max: -6.1 }),
      })),
    };
    providers.push(provider);
    providerBatch.set(db.collection('providers').doc(provider.id), provider);
  }
  await userBatch.commit();
  await providerBatch.commit();
  console.log(`Generated ${userCount} users and ${providers.length} providers.`);

  // --- 4. Generate Bookings & Reviews ---
  console.log('Generating bookings and reviews...');
  const bookings: Booking[] = [];
  const reviews: Review[] = [];
  const clientUsers = users.filter(u => u.role === 'user');
  let bookingBatch = db.batch();
  let reviewBatch = db.batch();

  if (clientUsers.length > 0) {
    for (const provider of providers) {
      if (!provider.services || provider.services.length === 0) continue;
      for (let i = 0; i < BOOKINGS_PER_PROVIDER; i++) {
        const client = faker.helpers.arrayElement(clientUsers);
        const service = faker.helpers.arrayElement(provider.services);
        const isPastBooking = faker.datatype.boolean();
        const bookingDate = isPastBooking ? faker.date.past({ years: 1 }) : faker.date.future({ years: 1 });

        const startTime = bookingDate;
        const createdAt = new Date(startTime.getTime() - faker.number.int({ min: 1, max: 30 }) * 24 * 60 * 60 * 1000);

        const status = isPastBooking
          ? faker.helpers.arrayElement(['completed', 'cancelled'])
          : faker.helpers.arrayElement(['confirmed', 'pending']);

        const booking: Booking = {
          id: faker.string.uuid(),
          providerId: provider.id,
          clientId: client.id,
          serviceId: service.id,
          startTime: startTime.toISOString(),
          endTime: new Date(startTime.getTime() + service.duration * 60000).toISOString(),
          status,
          totalPrice: service.price,
          createdAt: createdAt.toISOString(),
        };
        bookings.push(booking);
        bookingBatch.set(db.collection('bookings').doc(booking.id), booking);

        if (status === 'completed') {
          const review: Review = {
            id: faker.string.uuid(),
            providerId: provider.id,
            clientId: client.id,
            bookingId: booking.id,
            rating: faker.number.int({ min: 1, max: 5 }),
            comment: faker.lorem.sentences(),
            createdAt: new Date(new Date(booking.endTime).getTime() + 86400000).toISOString(),
            author: client.name,
          };
          reviews.push(review);
          reviewBatch.set(db.collection('reviews').doc(review.id), review);
        }
      }
    }
  }
  await bookingBatch.commit();
  await reviewBatch.commit();
  console.log(`Generated ${bookings.length} bookings and ${reviews.length} reviews.`);

  // --- 5. Update Provider Review Counts & Ratings ---
  console.log('Updating provider review counts and ratings...');
  const providerUpdateBatch = db.batch();
  for (const provider of providers) {
    const providerReviews = reviews.filter(r => r.providerId === provider.id);
    const reviewCount = providerReviews.length;
    const rating = reviewCount > 0
      ? providerReviews.reduce((acc, r) => acc + r.rating, 0) / reviewCount
      : 0;

    providerUpdateBatch.update(db.collection('providers').doc(provider.id), {
      reviewCount,
      rating: parseFloat(rating.toFixed(1)),
    });
  }
  await providerUpdateBatch.commit();
  console.log('Updated provider review data.');

  // --- 6. Generate Conversations & Messages ---
  console.log('Generating conversations and messages...');
  let convoBatch = db.batch();

  if (clientUsers.length > 0) {
    for (const provider of providers) {
      const client = faker.helpers.arrayElement(clientUsers);
      const conversationId = faker.string.uuid();
      const messages: Message[] = [];

      for (let i = 0; i < faker.number.int({ min: 5, max: 15 }); i++) {
        const sender = faker.helpers.arrayElement([provider.userId, client.id]);
        const message: Message = {
          id: faker.string.uuid(),
          conversationId,
          senderId: sender,
          text: faker.lorem.sentence(),
          isRead: true,
          createdAt: faker.date.recent({ days: 30 }).toISOString(),
        };
        messages.push(message);
        convoBatch.set(db.collection('conversations').doc(conversationId).collection('messages').doc(message.id), message);
      }

      if (messages.length > 0) {
        messages.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        const lastMessage = messages[0];

        const conversation: Conversation = {
          id: conversationId,
          participants: [provider.userId, client.id],
          lastMessage,
          unreadCount: 0,
        };
        convoBatch.set(db.collection('conversations').doc(conversationId), conversation);
      }
    }
  }
  await convoBatch.commit();
  console.log('Generated conversations and messages.');

  // --- 7. Generate Notifications ---
  console.log('Generating notifications...');
  const notificationBatch = db.batch();
  for (const user of users) {
    const notification = {
      id: faker.string.uuid(),
      userId: user.id,
      message: 'Welcome to the platform! Your journey starts now.',
      isRead: faker.datatype.boolean(),
      createdAt: new Date().toISOString(),
      icon: 'party',
      title: 'Welcome!'
    };
    notificationBatch.set(db.collection('users').doc(user.id).collection('notifications').doc(notification.id), notification);
  }
  await notificationBatch.commit();
  console.log('Generated notifications.');

  console.log('\nDatabase seed complete!');
};

seedDatabase().catch(error => {
  console.error('Error seeding database:', error);
  process.exit(1);
});
