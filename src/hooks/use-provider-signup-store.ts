import {create} from 'zustand';
import type {Service, Availability, TimeSlot} from '@/lib/types';

// Updated PortfolioItem interface
export interface PortfolioItem {
  id: string;
  type: 'image' | 'embed';
  url: string;
  caption: string;
  isCover: boolean;
  status?: 'uploading' | 'completed' | 'error' | 'queued';
  progress?: number;
}

interface ProviderSignUpState {
  name: string;
  location: string;
  services: Service[];
  availability: Availability;
  bio: string;
  portfolio: PortfolioItem[];
  setBusinessInfo: (info: { name: string; location: string }) => void;
  setServices: (services: Service[]) => void;
  addService: (service: Service) => void;
  setAvailability: (availability: Availability) => void;
  setBio: (bio: string) => void;
  setPortfolio: (portfolio: PortfolioItem[]) => void; 
  updatePortfolioItem: (id: string, updates: Partial<PortfolioItem>) => void;
  reset: () => void;
}

const initialState: Omit<ProviderSignUpState, 'setBusinessInfo' | 'setServices' | 'addService' | 'setAvailability' | 'setBio' | 'setPortfolio' | 'updatePortfolioItem' | 'reset'> = {
  name: '',
  location: '',
  services: [],
  availability: {
    monday: [],
    tuesday: [],
    wednesday: [],
    thursday: [],
    friday: [],
    saturday: [],
    sunday: [],
    exceptions: {},
  },
  bio: '',
  portfolio: [],
};

export const useProviderSignUpStore = create<ProviderSignUpState>((set) => ({
  ...initialState,
  setBusinessInfo: (info) => set({name: info.name, location: info.location}),
  setServices: (services) => set({services}),
  addService: (service) => set((state) => ({services: [...state.services, service]})),
  setAvailability: (availability) => set({availability}),
  setBio: (bio) => set({bio}),
  setPortfolio: (portfolio) => set({portfolio}),
  updatePortfolioItem: (id, updates) => set(state => ({
      portfolio: state.portfolio.map(item =>
          item.id === id ? { ...item, ...updates } : item
      )
  })),
  reset: () => set(initialState),
}));
