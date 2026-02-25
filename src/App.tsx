import { AppProvider } from '@/context/AppContext';
import { Header } from '@/components/layout/Header';
import { MainTabs } from '@/components/layout/MainTabs';
import { HistorySheet } from '@/components/history/HistorySheet';

function AppContent() {
  return (
    <div className="min-h-screen flex flex-col relative overflow-hidden bg-background transition-colors duration-500">
      {/* Decorative floating orbs: More subtle and premium */}
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      >
        <div className="absolute -top-32 -left-32 w-[30rem] h-[30rem] rounded-full bg-primary/10 blur-[120px] mix-blend-multiply dark:mix-blend-soft-light animate-pulse" />
        <div className="absolute top-1/2 -right-40 w-[35rem] h-[35rem] rounded-full bg-indigo-400/5 blur-[100px] mix-blend-screen animate-pulse delay-700" />
        <div className="absolute -bottom-48 left-1/4 w-[25rem] h-[25rem] rounded-full bg-primary/8 blur-[90px] animate-pulse delay-1000" />
      </div>

      <div className="relative z-10 flex flex-col flex-1">
        <Header />
        <main className="flex-1 flex flex-col">
          <MainTabs />
        </main>
        <HistorySheet />
      </div>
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
