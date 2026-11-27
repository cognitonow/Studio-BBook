
'use server';

import {Booking, ClientDashboardData, Provider, ProviderDashboardData, Review, Service, ServiceCategoryEnum} from '@/lib/types';
import {getProviderByUserId} from './providers';
import { getAuthenticatedUser } from '@/lib/auth-server'; // Import the secure function

// Functions from client.ts
export async function getUpcomingBookingsForClient(): Promise<Booking[]> {
  const userId = await getAuthenticatedUser();
  if (!userId) throw new Error('User not authenticated');
  console.log(`Fetching upcoming bookings for client ${userId}`);
  return [];
}

export async function getPastBookingsForClient(): Promise<Booking[]> {
  const userId = await getAuthenticatedUser();
  if (!userId) throw new Error('User not authenticated');
  console.log(`Fetching past bookings for client ${userId}`);
  return [];
}

export async function getFavoriteProviders(): Promise<Provider[]> {
  const userId = await getAuthenticatedUser();
  if (!userId) throw new Error('User not authenticated');
  console.log(`Fetching favorite providers for user ${userId}`);
  return [];
}

// Functions from provider.ts
export async function getUpcomingBookingsForProvider(): Promise<Booking[]> {
    const userId = await getAuthenticatedUser();
    if (!userId) throw new Error('User not authenticated');
    const provider = await getProviderByUserId(userId);
    if (!provider) return [];
    console.log(`Fetching upcoming bookings for provider ${provider.id}`);
    return [];
}

export async function getRecentReviewsForProvider(): Promise<Review[]> {
    const userId = await getAuthenticatedUser();
    if (!userId) throw new Error('User not authenticated');
    const provider = await getProviderByUserId(userId);
    if (!provider) return [];
    console.log(`Fetching recent reviews for provider ${provider.id}`);
    return [];
}

export async function getProviderPerformanceMetrics(): Promise<Record<string, unknown>> {
    const userId = await getAuthenticatedUser();
    if (!userId) throw new Error('User not authenticated');
    const provider = await getProviderByUserId(userId);
    if (!provider) return {};
    console.log(`Fetching performance metrics for provider ${provider.id}`);
    return {};
}

async function getServicesByIds(serviceIds: string[]): Promise<Service[]> {
  // In a real app, you would fetch this from your database
  return serviceIds.map(id => ({
    id,
    name: `Service ${id}`,
    description: 'A mock service description.',
    price: 50,
    duration: 60,
    providerId: 'mock-provider',
    category: ServiceCategoryEnum.OTHER,
  }));
}

// Original dashboard functions
export async function getClientDashboardData(): Promise<ClientDashboardData> {
  const [upcomingBookings, pastBookings, favoriteProviders, recommendedProviders] = await Promise.all([
    getUpcomingBookingsForClient(),
    getPastBookingsForClient(),
    getFavoriteProviders(),
    Promise.resolve([]), // Assuming no direct fetch for recent reviews for a client
  ]);

  return {upcomingBookings, pastBookings, favoriteProviders};
}

export async function getProviderDashboardData(): Promise<ProviderDashboardData | null> {
    const userId = await getAuthenticatedUser();
    if (!userId) throw new Error('User not authenticated');
    
  const provider = await getProviderByUserId(userId);
  if (!provider) {
    return null;
  }

  // Assuming provider.services is an array of service IDs (string[])
  const serviceIds = (provider.services as unknown as string[]) || [];
  const populatedServices = await getServicesByIds(serviceIds);

  const [upcomingBookings, pastBookings, clients] = await Promise.all([
    getUpcomingBookingsForProvider(),
    Promise.resolve([]), // Mock past bookings
    Promise.resolve([]), // Mock clients
  ]);

  return {
    upcomingBookings,
    pastBookings,
    clients,
    stats: {
        totalEarnings: { value: 1000, change: 0 },
        totalBookings: { value: 10, change: 0 },
        averageRating: { value: 4.5, change: 0 },
    }
  };
}
