import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { useAppContext } from '@/context/AppContext';
import { ConverterTab } from '@/components/converter/ConverterTab';
import { GeneralCalculator } from '@/components/calculator/GeneralCalculator';
import { FinanceTab } from '@/components/finance/FinanceTab';
import { DDayTab } from '@/components/dday/DDayTab';
import type { MainTab } from '@/types';

const TAB_LABELS: Record<MainTab, string> = {
  converter: '단위변환',
  calculator: '계산기',
  finance: '금융계산',
  dday: 'D-Day',
};

export function MainTabs() {
  const { activeTab, setActiveTab } = useAppContext();

  return (
    <Tabs
      value={activeTab}
      onValueChange={v => setActiveTab(v as MainTab)}
      className="flex flex-col flex-1"
    >
      <div className="max-w-xl mx-auto w-full px-6 pt-6">
        <TabsList className="w-full h-12 p-1.5 bg-secondary border-2 border-border rounded-xl grid grid-cols-4">
          {(Object.keys(TAB_LABELS) as MainTab[]).map(tab => (
            <TabsTrigger 
              key={tab} 
              value={tab} 
              className="text-xs sm:text-sm font-bold rounded-lg data-[state=active]:bg-background data-[state=active]:text-primary data-[state=active]:shadow-md data-[state=active]:border data-[state=active]:border-border/30 transition-all duration-200"
            >
              {TAB_LABELS[tab]}
            </TabsTrigger>
          ))}
        </TabsList>
      </div>

      <div className="max-w-xl mx-auto w-full px-6 py-6 flex-1">
        <TabsContent value="converter" className="mt-0 focus-visible:outline-none animate-in fade-in slide-in-from-bottom-2 duration-300">
          <ConverterTab />
        </TabsContent>
        <TabsContent value="calculator" className="mt-0 focus-visible:outline-none animate-in fade-in zoom-in-95 duration-500">
          <GeneralCalculator />
        </TabsContent>
        <TabsContent value="finance" className="mt-0 focus-visible:outline-none animate-in fade-in zoom-in-95 duration-500">
          <FinanceTab />
        </TabsContent>
        <TabsContent value="dday" className="mt-0 focus-visible:outline-none animate-in fade-in zoom-in-95 duration-500">
          <DDayTab />
        </TabsContent>
      </div>
    </Tabs>

  );
}
