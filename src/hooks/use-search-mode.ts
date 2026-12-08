import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { BackHandler } from 'react-native';

/**
 * Inline header search (Contacts, New Message): open/close state and the query. While the field is
 * open and the screen is focused, Android back closes the search instead of leaving the screen.
 */
export function useSearchMode() {
  const [searching, setSearching] = useState(false);
  const [query, setQuery] = useState('');

  const open = useCallback(() => setSearching(true), []);
  const close = useCallback(() => {
    setSearching(false);
    setQuery('');
  }, []);

  useFocusEffect(
    useCallback(() => {
      if (!searching) return undefined;
      const sub = BackHandler.addEventListener('hardwareBackPress', () => {
        close();
        return true;
      });
      return () => sub.remove();
    }, [searching, close]),
  );

  /** The trimmed query while searching, otherwise ''. */
  const activeQuery = searching ? query.trim() : '';
  return { searching, query, setQuery, open, close, activeQuery };
}
