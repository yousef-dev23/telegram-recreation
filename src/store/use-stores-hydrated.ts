import { useSyncExternalStore } from 'react';

import { useAppearanceStore } from './appearance-store';
import { useAuthStore } from './auth-store';
import { useChatStore } from './chat-store';

const stores = [useAppearanceStore, useAuthStore, useChatStore];
const allHydrated = () => stores.every((s) => s.persist.hasHydrated());
const subscribe = (onChange: () => void) => {
  const unsubscribe = stores.map((s) => s.persist.onFinishHydration(onChange));
  return () => unsubscribe.forEach((u) => u());
};

/** True once every persisted store has loaded from AsyncStorage (keeps the splash up until then). */
export function useStoresHydrated(): boolean {
  return useSyncExternalStore(subscribe, allHydrated, allHydrated);
}
