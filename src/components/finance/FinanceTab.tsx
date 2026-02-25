import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { useAppContext } from '@/context/AppContext';
import { VatCalculator } from './VatCalculator';
import { SavingsCalculator } from './SavingsCalculator';
import { LoanCalculator } from './LoanCalculator';
import type { FinanceSubTab } from '@/types';

const SUB_TAB_LABELS: Record<FinanceSubTab, string> = {
  vat: '부가세',
  savings: '예적금',
  loan: '대출',
};

export function FinanceTab() {
  const { financeSubTab, setFinanceSubTab } = useAppContext();

  return (
    <Tabs
      value={financeSubTab}
      onValueChange={v => setFinanceSubTab(v as FinanceSubTab)}
    >
      <TabsList className="w-full h-11 p-1 bg-muted/20 border border-border/30 rounded-xl grid grid-cols-3 mb-6">
        {(Object.keys(SUB_TAB_LABELS) as FinanceSubTab[]).map(tab => (
          <TabsTrigger 
            key={tab} 
            value={tab} 
            className="text-xs sm:text-sm font-medium rounded-lg data-[state=active]:bg-background data-[state=active]:text-primary data-[state=active]:shadow-sm transition-all duration-200"
          >
            {SUB_TAB_LABELS[tab]}
          </TabsTrigger>
        ))}
      </TabsList>


      <TabsContent value="vat" className="mt-0">
        <VatCalculator />
      </TabsContent>
      <TabsContent value="savings" className="mt-0">
        <SavingsCalculator />
      </TabsContent>
      <TabsContent value="loan" className="mt-0">
        <LoanCalculator />
      </TabsContent>
    </Tabs>
  );
}
