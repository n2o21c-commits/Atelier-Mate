import { AppProvider } from '@/context/AppContext';
import { Header } from '@/components/layout/Header';
import { MainTabs } from '@/components/layout/MainTabs';
import { HistorySheet } from '@/components/history/HistorySheet';

function AppContent() {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />
      <main className="flex-1 flex flex-col">
        <MainTabs />
      </main>
      <HistorySheet />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
