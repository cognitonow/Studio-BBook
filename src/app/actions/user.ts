'use server';

import { User, UserRole } from "@/lib/types";
import { getUser } from "@/lib/get-user-server";

// This is a mock function. In a real app, you would update the user's favourites in your database.
export async function toggleFavouriteProvider(userId: string, providerId: string, isFavouriting: boolean) {
    console.log(`User ${userId} is ${isFavouriting ? 'favouriting' : 'unfavouriting'} provider ${providerId}`);
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 500));

    // To simulate a potential error, uncomment the following lines:
    // if (Math.random() > 0.8) {
    //   throw new Error('Failed to update favourite status');
    // }

    return { success: true };
}

// This is a mock function. In a real app, you would fetch this from your database.
const mockUsers: User[] = [
    {
        id: 'user-123',
        uid: 'mock-user-123',
        name: 'John Doe',
        email: 'john.doe@example.com',
        role: UserRole.User,
        createdAt: new Date().toISOString(),
        onboardingCompleted: true,
        favouriteProviders: ['provider-1', 'provider-3'],
        badges: [],
        profilePictureUrl: 'https://i.pravatar.cc/150?u=a042581f4e29026704d'
    }
];

export async function getUserById(userId: string): Promise<User | null> {
    console.log(`Fetching user with id: ${userId}`);
    await new Promise(resolve => setTimeout(resolve, 500));
    const user = mockUsers.find(u => u.id === userId);
    return user || null;
}

export async function updateUser(userId: string, updates: Partial<User>): Promise<User | null> {
    console.log(`Updating user ${userId} with`, updates);
    await new Promise(resolve => setTimeout(resolve, 500));
    const userIndex = mockUsers.findIndex(u => u.id === userId);
    if (userIndex === -1) {
        return null;
    }
    mockUsers[userIndex] = { ...mockUsers[userIndex], ...updates };
    return mockUsers[userIndex];
}

export async function getCurrentUser(): Promise<User | null> {
    const authUser = await getUser();
    if (!authUser) {
        return null;
    }
    // In a real app, you might want to fetch the user profile from your database
    // using the authUser.uid
    const user = mockUsers.find(u => u.uid === authUser.uid);
    return user || null;
}
