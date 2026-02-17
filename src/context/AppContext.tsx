import { createContext, useContext, useState } from 'react';
import { useTheme } from '@/hooks/useTheme';
import { useHistory } from '@/hooks/useHistory';
import { useDDay } from '@/hooks/useDDay';
import type { AppContextValue, MainTab, FinanceSubTab, HistoryEntry } from '@/types';

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const { theme, toggleTheme } = useTheme();
  const { history, addHistory, deleteHistory, clearHistory } = useHistory();
  const { ddays, addDDay, deleteDDay } = useDDay();

  const [activeTab, setActiveTab] = useState<MainTab>('converter');
  const [financeSubTab, setFinanceSubTab] = useState<FinanceSubTab>('vat');
  const [isHistoryOpen, setHistoryOpen] = useState(false);
  const [pendingRestore, setPendingRestore] = useState<HistoryEntry | null>(null);

  const value: AppContextValue = {
    theme,
    toggleTheme,
    activeTab,
    setActiveTab,
    financeSubTab,
    setFinanceSubTab,
    history,
    addHistory,
    deleteHistory,
    clearHistory,
    ddays,
    addDDay,
    deleteDDay,
    isHistoryOpen,
    setHistoryOpen,
    pendingRestore,
    setPendingRestore,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useAppContext() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useAppContext must be used within AppProvider');
  return ctx;
}
