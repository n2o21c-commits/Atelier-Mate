import { Trash2, Clock } from 'lucide-react';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { useAppContext } from '@/context/AppContext';
import { HistoryItem } from './HistoryItem';

export function HistorySheet() {
  const { isHistoryOpen, setHistoryOpen, history, clearHistory } = useAppContext();

  return (
    <Sheet open={isHistoryOpen} onOpenChange={setHistoryOpen}>
      <SheetContent
        side="right"
        className="w-full sm:max-w-sm p-0 flex flex-col"
      >
        <SheetHeader className="px-4 pt-4 pb-3 border-b border-border">
          <div className="flex items-center justify-between">
            <SheetTitle className="text-base flex items-center gap-2">
              <Clock className="h-4 w-4" />
              계산 기록
            </SheetTitle>
            {history.length > 0 && (
              <Button
                variant="ghost"
                size="sm"
                className="text-xs text-muted-foreground hover:text-destructive h-7 px-2"
                onClick={clearHistory}
              >
                <Trash2 className="h-3 w-3 mr-1" />
                전체 삭제
              </Button>
            )}
          </div>
        </SheetHeader>

        {history.length === 0 ? (
          <div className="flex flex-col items-center justify-center flex-1 gap-3 text-center px-4">
            <Clock className="h-10 w-10 text-muted-foreground/40" />
            <p className="text-sm text-muted-foreground">기록이 없습니다.</p>
            <p className="text-xs text-muted-foreground/60">
              계산을 하면 여기에 기록이 남습니다.
            </p>
          </div>
        ) : (
          <ScrollArea className="flex-1">
            <div className="px-2 py-2">
              {history.map((entry, idx) => (
                <div key={entry.id}>
                  <HistoryItem entry={entry} />
                  {idx < history.length - 1 && (
                    <Separator className="my-0.5 opacity-50" />
                  )}
                </div>
              ))}
            </div>
          </ScrollArea>
        )}
      </SheetContent>
    </Sheet>
  );
}
