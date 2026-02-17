import { useState } from 'react';
import { Plus } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { useAppContext } from '@/context/AppContext';

export function DDayAddForm() {
  const { addDDay } = useAppContext();
  const [label, setLabel] = useState('');
  const [targetDate, setTargetDate] = useState('');

  const today = new Date().toISOString().split('T')[0];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!label.trim() || !targetDate) return;
    addDDay({ label: label.trim(), targetDate });
    setLabel('');
    setTargetDate('');
  };

  const isValid = label.trim().length > 0 && targetDate.length > 0;

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-medium text-muted-foreground">D-Day 추가</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="space-y-1.5">
            <Label className="text-xs">이름</Label>
            <Input
              placeholder="예: 납기일, 전시회, 마감일"
              value={label}
              onChange={e => setLabel(e.target.value)}
              maxLength={50}
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">날짜</Label>
            <Input
              type="date"
              value={targetDate}
              onChange={e => setTargetDate(e.target.value)}
              min={today}
              className="font-[Inter]"
            />
          </div>
          <Button type="submit" disabled={!isValid} className="w-full" size="sm">
            <Plus className="h-4 w-4 mr-1" />
            추가
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
