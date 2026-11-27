import {create} from 'zustand';
import {Provider} from '@/lib/types';

interface ProviderState {
  provider: Provider | null;
  setProvider: (provider: Provider | null) => void;
}

export const useProviderStore = create<ProviderState>((set) => ({
  provider: null,
  setProvider: (provider) => set({provider}),
}));