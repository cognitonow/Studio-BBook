'use client';

import { create } from 'zustand';
import { UserRole, User } from '@/lib/types';

// This is a mock user. In a real app, you would fetch the user from your auth provider
const mockUser: User = {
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
};

interface UserState {
  user: User | null;
  setUser: (user: User | null) => void;
  isLoading: boolean;
  setIsLoading: (isLoading: boolean) => void;
}

export const useUserStore = create<UserState>((set) => ({
  user: mockUser, // Note: you might want to initialize with null in a real app
  setUser: (user) => set({ user }),
  isLoading: true, // Default to true initially
  setIsLoading: (isLoading) => set({ isLoading }),
}));
