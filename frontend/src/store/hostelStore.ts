import { create } from 'zustand';
import type { Hostel, DashboardAnalytics } from '../types';
import { hostelService } from '../services/hostel';
import { analyticsService } from '../services/analytics';

interface HostelState {
  hostels: Hostel[];
  selectedHostel: Hostel | null;
  dashboard: DashboardAnalytics | null;
  isLoading: boolean;
  fetchHostels: () => Promise<void>;
  fetchHostel: (id: string) => Promise<void>;
  fetchDashboard: () => Promise<void>;
  addHostel: (hostel: Partial<Hostel>) => Promise<Hostel>;
  updateHostel: (id: string, updates: Partial<Hostel>) => Promise<void>;
  removeHostel: (id: string) => Promise<void>;
}

export const useHostelStore = create<HostelState>((set, get) => ({
  hostels: [],
  selectedHostel: null,
  dashboard: null,
  isLoading: false,

  fetchHostels: async () => {
    set({ isLoading: true });
    try {
      const response = await hostelService.list();
      set({ hostels: response.data, isLoading: false });
    } catch {
      set({ isLoading: false });
    }
  },

  fetchHostel: async (id) => {
    set({ isLoading: true });
    try {
      const hostel = await hostelService.getById(id);
      set({ selectedHostel: hostel, isLoading: false });
    } catch {
      set({ isLoading: false });
    }
  },

  fetchDashboard: async () => {
    try {
      const dashboard = await analyticsService.getDashboard();
      set({ dashboard });
    } catch {
      // silently fail
    }
  },

  addHostel: async (hostel) => {
    const created = await hostelService.create(hostel);
    set({ hostels: [created, ...get().hostels] });
    return created;
  },

  updateHostel: async (id, updates) => {
    const updated = await hostelService.update(id, updates);
    set({
      hostels: get().hostels.map((h) => (h.id === id ? updated : h)),
      selectedHostel: get().selectedHostel?.id === id ? updated : get().selectedHostel,
    });
  },

  removeHostel: async (id) => {
    await hostelService.remove(id);
    set({ hostels: get().hostels.filter((h) => h.id !== id) });
  },
}));
