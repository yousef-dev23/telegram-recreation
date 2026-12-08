import AsyncStorage from '@react-native-async-storage/async-storage';
import type { PersistStorage, StorageValue } from 'zustand/middleware';

function isStorageValue(value: unknown): value is StorageValue<unknown> {
  return typeof value === 'object' && value !== null && 'state' in value;
}

/**
 * AsyncStorage adapter for every persisted store (auth, appearance, chats) that never throws while
 * reading. zustand's `persist` does not finish hydrating when `getItem` rejects (e.g. on corrupted
 * JSON), which would leave the splash up forever. Here, unreadable or malformed data is removed and
 * reported as "nothing saved", so the store keeps its initial state and hydration always completes.
 * The stored format (`{ state, version }` as JSON) is the same as zustand's `createJSONStorage`, so
 * data saved before the switch is read unchanged. Validating the decoded state is the store's job.
 */
export function createSafeJsonStorage<S>(label: string): PersistStorage<S> {
  return {
    getItem: async (name) => {
      let raw: string | null;
      try {
        raw = await AsyncStorage.getItem(name);
      } catch (error) {
        console.warn(`[${label}] could not read saved data; using defaults`, error);
        return null;
      }
      if (raw === null) return null;
      try {
        const parsed: unknown = JSON.parse(raw);
        if (!isStorageValue(parsed)) throw new Error('missing "state"');
        return parsed as StorageValue<S>;
      } catch (error) {
        console.warn(`[${label}] saved data is corrupted; discarding it and using defaults`, error);
        await AsyncStorage.removeItem(name).catch(() => {});
        return null;
      }
    },
    setItem: (name, value) => AsyncStorage.setItem(name, JSON.stringify(value)),
    removeItem: (name) => AsyncStorage.removeItem(name),
  };
}
