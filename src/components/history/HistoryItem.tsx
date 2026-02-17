import { Trash2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useAppContext } from '@/context/AppContext';
import { formatRelativeTime } from '@/lib/utils';
import { HISTORY_CATEGORY_LABELS } from '@/lib/constants';
import type { HistoryEntry, FinanceSubTab, MainTab } from '@/types';

interface HistoryItemProps {
  entry: HistoryEntry;
}

const CATEGORY_VARIANT: Record<string, 'default' | 'secondary' | 'outline'> = {
  converter: 'outline',
  vat: 'secondary',
  savings: 'default',
  loan: 'default',
};

const CATEGORY_TO_TAB: Record<string, { tab: MainTab; subTab?: FinanceSubTab }> = {
  converter: { tab: 'converter' },
  vat: { tab: 'finance', subTab: 'vat' },
  savings: { tab: 'finance', subTab: 'savings' },
  loan: { tab: 'finance', subTab: 'loan' },
};

export function HistoryItem({ entry }: HistoryItemProps) {
  const { deleteHistory, setPendingRestore, setActiveTab, setFinanceSubTab, setHistoryOpen } =
    useAppContext();

  const handleClick = () => {
    const dest = CATEGORY_TO_TAB[entry.category];
    if (dest) {
      setActiveTab(dest.tab);
      if (dest.subTab) setFinanceSubTab(dest.subTab);
    }
    setPendingRestore(entry);
    setHistoryOpen(false);
  };

  return (
    <div
      className="flex items-start gap-3 p-3 rounded-md hover:bg-muted/50 cursor-pointer group transition-colors"
      onClick={handleClick}
      role="button"
      tabIndex={0}
      onKeyDown={e => e.key === 'Enter' && handleClick()}
    >
      <Badge
        variant={CATEGORY_VARIANT[entry.category] ?? 'outline'}
        className="mt-0.5 shrink-0 text-[10px] px-1.5 py-0"
      >
        {HISTORY_CATEGORY_LABELS[entry.category] ?? entry.category}
      </Badge>

      <div className="flex-1 min-w-0">
        <p className="text-sm leading-snug break-words">{entry.label}</p>
        <p className="text-xs text-muted-foreground mt-0.5">
          {formatRelativeTime(entry.timestamp)}
        </p>
      </div>

      <Button
        variant="ghost"
        size="icon"
        className="shrink-0 h-7 w-7 opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-destructive transition-opacity"
        onClick={e => {
          e.stopPropagation();
          deleteHistory(entry.id);
        }}
        aria-label="기록 삭제"
      >
        <Trash2 className="h-3.5 w-3.5" />
      </Button>
    </div>
  );
}
