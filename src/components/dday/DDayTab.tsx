import { CalendarDays } from 'lucide-react';
import { useAppContext } from '@/context/AppContext';
import { DDayAddForm } from './DDayAddForm';
import { DDayCard } from './DDayCard';
import { calcDaysRemaining } from '@/lib/calculations/dday';

export function DDayTab() {
  const { ddays, deleteDDay } = useAppContext();

  // Sort by daysRemaining ascending; past items (negative) go to bottom
  const sorted = [...ddays].sort((a, b) => {
    const da = calcDaysRemaining(a.targetDate);
    const db = calcDaysRemaining(b.targetDate);
    const isPastA = da < 0;
    const isPastB = db < 0;
    if (isPastA && !isPastB) return 1;
    if (!isPastA && isPastB) return -1;
    return da - db;
  });

  return (
    <div className="space-y-4">
      <DDayAddForm />

      {sorted.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 text-center gap-3">
          <CalendarDays className="h-10 w-10 text-muted-foreground/40" />
          <p className="text-sm text-muted-foreground">등록된 D-Day가 없습니다.</p>
          <p className="text-xs text-muted-foreground/60">
            위에서 날짜를 추가해 보세요.
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {sorted.map(item => (
            <DDayCard key={item.id} item={item} onDelete={deleteDDay} />
          ))}
        </div>
      )}
    </div>
  );
}
