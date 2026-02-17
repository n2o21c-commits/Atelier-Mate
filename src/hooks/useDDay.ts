import { useCallback } from 'react';
import { useLocalStorage } from './useLocalStorage';
import { STORAGE_KEYS } from '@/lib/constants';
import { generateId } from '@/lib/utils';
import type { DDayItem } from '@/types';

export function useDDay() {
  const [ddays, setDDays] = useLocalStorage<DDayItem[]>(
    STORAGE_KEYS.DDAY,
    []
  );

  const addDDay = useCallback(
    (item: Omit<DDayItem, 'id' | 'createdAt'>) => {
      const newItem: DDayItem = {
        ...item,
        id: generateId(),
        createdAt: Date.now(),
      };
      setDDays(prev => [...prev, newItem]);
    },
    [setDDays]
  );

  const deleteDDay = useCallback(
    (id: string) => {
      setDDays(prev => prev.filter(d => d.id !== id));
    },
    [setDDays]
  );

  return { ddays, addDDay, deleteDDay };
}
