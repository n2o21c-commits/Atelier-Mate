import { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { useAppContext } from '@/context/AppContext';
import { calcVatFromSupply, calcVatFromTotal } from '@/lib/calculations/vat';
import { formatKRW, isValidPositiveNumber } from '@/lib/utils';
import type { VatPayload } from '@/types';

export function VatCalculator() {
  const { addHistory, pendingRestore, setPendingRestore, financeSubTab } = useAppContext();

  const [direction, setDirection] = useState<'supply-to-total' | 'total-to-supply'>(
    'supply-to-total'
  );
  const [inputValue, setInputValue] = useState('');
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Restore from history
  useEffect(() => {
    if (
      pendingRestore &&
      pendingRestore.category === 'vat' &&
      financeSubTab === 'vat'
    ) {
      const payload = pendingRestore.payload as unknown as VatPayload;
      setDirection(payload.direction);
      setInputValue(payload.inputValue);
      setPendingRestore(null);
    }
  }, [pendingRestore, setPendingRestore, financeSubTab]);

  const num = parseFloat(inputValue);
  const isValid = isValidPositiveNumber(inputValue) && num >= 0;

  const result = isValid
    ? direction === 'supply-to-total'
      ? calcVatFromSupply(num)
      : calcVatFromTotal(num)
    : null;

  // Auto-save history
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (!result) return;

    debounceRef.current = setTimeout(() => {
      const label =
        direction === 'supply-to-total'
          ? `공급가 ${formatKRW(result.supplyPrice)}원 → 합계 ${formatKRW(result.total)}원`
          : `합계 ${formatKRW(result.total)}원 → 공급가 ${formatKRW(result.supplyPrice)}원`;

      addHistory({
        category: 'vat',
        label,
        payload: {
          direction,
          inputValue,
          supplyPrice: result.supplyPrice,
          vatAmount: result.vatAmount,
          total: result.total,
        } satisfies VatPayload,
      });
    }, 800);

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [inputValue, direction]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium text-muted-foreground">부가세 계산</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <Label className="text-sm">
              {direction === 'supply-to-total' ? '공급가 → 합계 계산' : '합계 → 공급가 역산'}
            </Label>
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground">공급가</span>
              <Switch
                checked={direction === 'total-to-supply'}
                onCheckedChange={checked => {
                  setDirection(checked ? 'total-to-supply' : 'supply-to-total');
                  setInputValue('');
                }}
              />
              <span className="text-xs text-muted-foreground">합계</span>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs">
              {direction === 'supply-to-total' ? '공급가액 (원)' : '합계금액 (원)'}
            </Label>
            <Input
              type="number"
              inputMode="numeric"
              placeholder="0"
              value={inputValue}
              onChange={e => setInputValue(e.target.value)}
              className="font-[Inter] text-right tabular-nums text-base"
            />
          </div>
        </CardContent>
      </Card>

      {result && (
        <Card className="bg-muted/30">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">계산 결과</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">공급가액</span>
              <span className="font-[Inter] tabular-nums font-medium">
                {formatKRW(result.supplyPrice)}원
              </span>
            </div>
            <Separator />
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">부가세 (10%)</span>
              <span className="font-[Inter] tabular-nums font-medium text-amber-600 dark:text-amber-400">
                {formatKRW(result.vatAmount)}원
              </span>
            </div>
            <Separator />
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium">합계금액</span>
              <span className="font-[Inter] tabular-nums font-bold text-lg">
                {formatKRW(result.total)}원
              </span>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
