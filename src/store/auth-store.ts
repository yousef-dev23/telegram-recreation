import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { createSafeJsonStorage } from './storage';

/** Fictional sample number (+1 555 010 2026) and the fixed demo verification code. */
export const SAMPLE_COUNTRY_ISO = 'US';
export const SAMPLE_PHONE_DIGITS = '5550102026';
export const DEMO_CODE = '12345';

type AuthState = {
  countryIso: string;
  phoneDigits: string;
  isSignedIn: boolean;
  setCountry: (iso: string) => void;
  setPhoneDigits: (digits: string) => void;
  signIn: () => void;
  signOut: () => void;
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      countryIso: SAMPLE_COUNTRY_ISO,
      phoneDigits: SAMPLE_PHONE_DIGITS,
      isSignedIn: false,
      setCountry: (countryIso) => set({ countryIso }),
      setPhoneDigits: (phoneDigits) => set({ phoneDigits }),
      signIn: () => set({ isSignedIn: true }),
      signOut: () => set({ isSignedIn: false }),
    }),
    {
      name: 'auth',
      version: 1,
      storage: createSafeJsonStorage<Pick<AuthState, 'countryIso' | 'phoneDigits' | 'isSignedIn'>>('auth-store'),
      partialize: ({ countryIso, phoneDigits, isSignedIn }) => ({ countryIso, phoneDigits, isSignedIn }),
    },
  ),
);
