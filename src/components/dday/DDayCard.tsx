import { Trash2 } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { calcDaysRemaining, formatDDay, getDDayVariant } from '@/lib/calculations/dday';
import type { DDayItem } from '@/types';

interface DDayCardProps {
  item: DDayItem;
  onDelete: (id: string) => void;
}

export function DDayCard({ item, onDelete }: DDayCardProps) {
  const daysRemaining = calcDaysRemaining(item.targetDate);
  const displayStr = formatDDay(daysRemaining);
  const variant = getDDayVariant(daysRemaining);

  const formattedDate = new Date(item.targetDate + 'T00:00:00').toLocaleDateString('ko-KR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <Card className={daysRemaining < 0 ? 'opacity-60' : ''}>
      <CardContent className="py-3 px-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Badge variant={variant} className="shrink-0 font-[Inter] tabular-nums text-sm px-2.5 py-0.5">
              {displayStr}
            </Badge>
            <div className="min-w-0">
              <p className="font-medium text-sm truncate">{item.label}</p>
              <p className="text-xs text-muted-foreground">{formattedDate}</p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="shrink-0 h-7 w-7 text-muted-foreground hover:text-destructive"
            onClick={() => onDelete(item.id)}
            aria-label={`${item.label} 삭제`}
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
