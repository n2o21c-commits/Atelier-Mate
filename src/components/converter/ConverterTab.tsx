import { useState, useEffect, useCallback, useRef } from 'react';
import { ArrowLeftRight } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useAppContext } from '@/context/AppContext';
import { convertFromLeft, convertFromRight, getUnits } from '@/lib/calculations/converter';
import { CONVERTER_TYPES, PRECISION_OPTIONS } from '@/lib/constants';
import { formatNumber, isValidPositiveNumber } from '@/lib/utils';
import type { ConverterType, ConverterPayload } from '@/types';

export function ConverterTab() {
  const { addHistory, pendingRestore, setPendingRestore } = useAppContext();

  const [converterType, setConverterType] = useState<ConverterType>('yd-m');
  const [precision, setPrecision] = useState(2);
  const [leftValue, setLeftValue] = useState('');
  const [rightValue, setRightValue] = useState('');
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastChangedSide = useRef<'left' | 'right' | null>(null);

  // Restore from history
  useEffect(() => {
    if (pendingRestore && pendingRestore.category === 'converter') {
      const payload = pendingRestore.payload as unknown as ConverterPayload;
      setConverterType(payload.type);
      setPrecision(payload.precision);
      setLeftValue(payload.fromValue);
      setRightValue(payload.toValue);
      setPendingRestore(null);
    }
  }, [pendingRestore, setPendingRestore]);

  const handleLeftChange = useCallback(
    (val: string) => {
      setLeftValue(val);
      lastChangedSide.current = 'left';
      if (val === '' || val === '-') {
        setRightValue('');
        return;
      }
      const num = parseFloat(val);
      if (!isNaN(num) && isFinite(num)) {
        setRightValue(formatNumber(convertFromLeft(converterType, num), precision));
      } else {
        setRightValue('');
      }
    },
    [converterType, precision]
  );

  const handleRightChange = useCallback(
    (val: string) => {
      setRightValue(val);
      lastChangedSide.current = 'right';
      if (val === '' || val === '-') {
        setLeftValue('');
        return;
      }
      const num = parseFloat(val);
      if (!isNaN(num) && isFinite(num)) {
        setLeftValue(formatNumber(convertFromRight(converterType, num), precision));
      } else {
        setLeftValue('');
      }
    },
    [converterType, precision]
  );

  // Recalculate when type or precision changes
  useEffect(() => {
    const side = lastChangedSide.current;
    if (side === 'left' && leftValue !== '') {
      const num = parseFloat(leftValue);
      if (!isNaN(num)) {
        setRightValue(formatNumber(convertFromLeft(converterType, num), precision));
      }
    } else if (side === 'right' && rightValue !== '') {
      const num = parseFloat(rightValue);
      if (!isNaN(num)) {
        setLeftValue(formatNumber(convertFromRight(converterType, num), precision));
      }
    }
  }, [converterType, precision]); // eslint-disable-line react-hooks/exhaustive-deps

  // Auto-save to history with debounce
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (!isValidPositiveNumber(leftValue) || !isValidPositiveNumber(rightValue)) return;

    debounceRef.current = setTimeout(() => {
      const units = getUnits(converterType);
      const typeLabel = CONVERTER_TYPES.find(t => t.value === converterType)?.label ?? '';
      addHistory({
        category: 'converter',
        label: `${typeLabel}: ${leftValue} ${units.from} = ${rightValue} ${units.to}`,
        payload: {
          type: converterType,
          fromValue: leftValue,
          toValue: rightValue,
          precision,
        } satisfies ConverterPayload,
      });
    }, 800);

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [leftValue, rightValue]); // eslint-disable-line react-hooks/exhaustive-deps

  const units = getUnits(converterType);

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium text-muted-foreground">설정</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs">변환 단위</Label>
              <Select
                value={converterType}
                onValueChange={v => {
                  setConverterType(v as ConverterType);
                  setLeftValue('');
                  setRightValue('');
                  lastChangedSide.current = null;
                }}
              >
                <SelectTrigger className="h-9 text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CONVERTER_TYPES.map(t => (
                    <SelectItem key={t.value} value={t.value}>
                      {t.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs">소수점 자리</Label>
              <Select
                value={String(precision)}
                onValueChange={v => setPrecision(Number(v))}
              >
                <SelectTrigger className="h-9 text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PRECISION_OPTIONS.map(o => (
                    <SelectItem key={o.value} value={String(o.value)}>
                      {o.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
            <ArrowLeftRight className="h-4 w-4" />
            변환
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="space-y-1.5">
            <Label className="text-xs uppercase tracking-wider text-muted-foreground">
              {units.from}
            </Label>
            <Input
              type="number"
              inputMode="decimal"
              placeholder="0"
              value={leftValue}
              onChange={e => handleLeftChange(e.target.value)}
              className="font-[Inter] text-right tabular-nums text-base"
            />
          </div>

          <div className="flex items-center justify-center py-1">
            <ArrowLeftRight className="h-4 w-4 text-muted-foreground" />
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs uppercase tracking-wider text-muted-foreground">
              {units.to}
            </Label>
            <Input
              type="number"
              inputMode="decimal"
              placeholder="0"
              value={rightValue}
              onChange={e => handleRightChange(e.target.value)}
              className="font-[Inter] text-right tabular-nums text-base"
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
