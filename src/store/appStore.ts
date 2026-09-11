import { create } from 'zustand';
import type { UserRole } from '@/types';

// UI-only state — no mock data here.
// All data comes from AppDataProvider (Firestore-backed).

interface AppStore {
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
  toggleSidebar: () => void;

  userRole: UserRole;
  setUserRole: (role: UserRole) => void;

  isDarkMode: boolean;
  setDarkMode: (dark: boolean) => void;
  toggleDarkMode: () => void;

  unreadNotifications: number;
  setUnreadNotifications: (count: number) => void;

  searchQuery: string;
  setSearchQuery: (query: string) => void;

  filterStatus: string;
  setFilterStatus: (status: string) => void;
}

export const useAppStore = create<AppStore>((set) => ({
  sidebarOpen: false,
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),

  userRole: 'admin',
  setUserRole: (role) => set({ userRole: role }),

  isDarkMode: false,
  setDarkMode: (dark) => set({ isDarkMode: dark }),
  toggleDarkMode: () => set((state) => ({ isDarkMode: !state.isDarkMode })),

  unreadNotifications: 0,
  setUnreadNotifications: (count) => set({ unreadNotifications: count }),

  searchQuery: '',
  setSearchQuery: (query) => set({ searchQuery: query }),

  filterStatus: 'all',
  setFilterStatus: (status) => set({ filterStatus: status }),
}));
