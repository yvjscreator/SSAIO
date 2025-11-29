import { create } from 'zustand';
import api from '@/lib/api';

interface StoreConfig {
    name: string;
    legal_name: string;
    logo: string | null;
    icon: string | null;
    country: string;
    currency: string;
    layout_home: string;
    layout_menu: string;
    primary_color: string;
    secondary_color: string;
    banners: any[];
}

interface ConfigState {
    config: StoreConfig | null;
    isLoading: boolean;
    error: string | null;
    fetchConfig: () => Promise<void>;
}

export const useConfigStore = create<ConfigState>((set) => ({
    config: null,
    isLoading: false,
    error: null,
    fetchConfig: async () => {
        set({ isLoading: true, error: null });
        try {
            const response = await api.get('/store/config/');
            set({ config: response.data, isLoading: false });
        } catch (error) {
            console.error('Failed to fetch store config:', error);
            set({ error: 'Failed to load store configuration', isLoading: false });
        }
    },
}));
