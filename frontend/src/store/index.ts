'use client';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User, AuthTokens } from '@/types';

interface AuthState {
  user: User | null;
  tokens: AuthTokens | null;
  isLoading: boolean;
  setAuth: (user: User, tokens: AuthTokens) => void;
  clearAuth: () => void;
  setUser: (user: User) => void;
  setLoading: (loading: boolean) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      tokens: null,
      isLoading: false,
      setAuth: (user, tokens) => set({ user, tokens }),
      clearAuth: () => set({ user: null, tokens: null }),
      setUser: (user) => set({ user }),
      setLoading: (isLoading) => set({ isLoading }),
    }),
    {
      name: 'djwale-auth',
      partialize: (state) => ({ user: state.user, tokens: state.tokens }),
    }
  )
);

interface CompareState {
  compareList: string[]; // vendor IDs
  addToCompare: (id: string) => void;
  removeFromCompare: (id: string) => void;
  clearCompare: () => void;
}

export const useCompareStore = create<CompareState>()(
  persist(
    (set, get) => ({
      compareList: [],
      addToCompare: (id) => {
        const list = get().compareList;
        if (list.length >= 4) return; // max 4
        if (!list.includes(id)) {
          set({ compareList: [...list, id] });
        }
      },
      removeFromCompare: (id) =>
        set({ compareList: get().compareList.filter((v) => v !== id) }),
      clearCompare: () => set({ compareList: [] }),
    }),
    { name: 'djwale-compare' }
  )
);

interface LangState {
  lang: 'en' | 'hi' | 'or';
  setLang: (lang: 'en' | 'hi' | 'or') => void;
}

export const useLangStore = create<LangState>()(
  persist(
    (set) => ({
      lang: 'en',
      setLang: (lang) => set({ lang }),
    }),
    { name: 'djwale-lang' }
  )
);

