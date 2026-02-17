export function calcDaysRemaining(targetDate: string): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(targetDate);
  target.setHours(0, 0, 0, 0);
  const diff = target.getTime() - today.getTime();
  return Math.ceil(diff / 86400000);
}

export function formatDDay(daysRemaining: number): string {
  if (daysRemaining === 0) return 'D-Day';
  if (daysRemaining > 0) return `D-${daysRemaining}`;
  return `D+${Math.abs(daysRemaining)}`;
}

export function getDDayVariant(
  daysRemaining: number
): 'default' | 'secondary' | 'destructive' | 'outline' {
  if (daysRemaining === 0) return 'destructive';
  if (daysRemaining > 0) return 'default';
  return 'secondary';
}
