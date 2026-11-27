'use client';
import {create} from 'zustand';
import type { Provider } from '@/lib/types';

interface DiscoverState {
  allProviders: Provider[];
  filteredProviders: Provider[];
  service: string | null;
  location: string | null;
  category: string | null;
  // Derived arrays for filter options
  locations: string[];
  categories: string[];
  services: string[];

  // Actions
  setAllProviders: (providers: Provider[]) => void;
  setFilteredProviders: (providers: Provider[]) => void;
  setLocation: (location: string | null) => void;
  setCategory: (category: string | null) => void;
  setService: (service: string | null) => void;
}

export const useDiscoverStore = create<DiscoverState>((set) => ({
  allProviders: [],
  filteredProviders: [],
  service: null,
  location: null,
  category: null,
  locations: [],
  categories: [],
  services: [],

  setAllProviders: (providers) => {
    // When all providers are set, derive the unique filter options from them.
    const locations = [...new Set(providers.flatMap(p => p.locations?.map(l => l.city) || []))].sort();
    const categories = [...new Set(providers.flatMap(p => p.services?.map(s => s.category) || []))].filter(Boolean).sort() as string[];
    const services = [...new Set(providers.flatMap(p => p.services?.map(s => s.name) || []))].sort();

    set({
      allProviders: providers,
      filteredProviders: providers, // Initially, all providers are shown
      locations,
      categories,
      services,
    });
  },

  setFilteredProviders: (providers) => set({ filteredProviders: providers }),

  setLocation: (location) => set({ location }),

  setCategory: (category) => set({ category }),

  setService: (service) => set({ service }),
}));
