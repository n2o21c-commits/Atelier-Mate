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
      <div className="max-w-lg mx-auto w-full px-4 pt-3">
        <TabsList className="w-full grid grid-cols-4">
          {(Object.keys(TAB_LABELS) as MainTab[]).map(tab => (
            <TabsTrigger key={tab} value={tab} className="text-xs sm:text-sm">
              {TAB_LABELS[tab]}
            </TabsTrigger>
          ))}
        </TabsList>
      </div>

      <div className="max-w-lg mx-auto w-full px-4 py-4 flex-1">
        <TabsContent value="converter" className="mt-0">
          <ConverterTab />
        </TabsContent>
        <TabsContent value="calculator" className="mt-0">
          <GeneralCalculator />
        </TabsContent>
        <TabsContent value="finance" className="mt-0">
          <FinanceTab />
        </TabsContent>
        <TabsContent value="dday" className="mt-0">
          <DDayTab />
        </TabsContent>
      </div>
    </Tabs>
  );
}
