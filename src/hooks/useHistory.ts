import { useCallback } from 'react';
import { useLocalStorage } from './useLocalStorage';
import { STORAGE_KEYS, MAX_HISTORY_ITEMS } from '@/lib/constants';
import { generateId } from '@/lib/utils';
import type { HistoryEntry } from '@/types';

export function useHistory() {
  const [history, setHistory] = useLocalStorage<HistoryEntry[]>(
    STORAGE_KEYS.HISTORY,
    []
  );

  const addHistory = useCallback(
    (entry: Omit<HistoryEntry, 'id' | 'timestamp'>) => {
      const newEntry: HistoryEntry = {
        ...entry,
        id: generateId(),
        timestamp: Date.now(),
      };
      setHistory(prev => [newEntry, ...prev].slice(0, MAX_HISTORY_ITEMS));
    },
    [setHistory]
  );

  const deleteHistory = useCallback(
    (id: string) => {
      setHistory(prev => prev.filter(e => e.id !== id));
    },
    [setHistory]
  );

  const clearHistory = useCallback(() => {
    setHistory([]);
  }, [setHistory]);

  return { history, addHistory, deleteHistory, clearHistory };
}
