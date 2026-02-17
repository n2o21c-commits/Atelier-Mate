import { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { useAppContext } from '@/context/AppContext';
import { calcSavings } from '@/lib/calculations/savings';
import { formatKRW, isValidPositiveNonZero, isValidPositiveNumber } from '@/lib/utils';
import type { SavingsProductType, InterestType, SavingsPayload } from '@/types';

export function SavingsCalculator() {
  const { addHistory, pendingRestore, setPendingRestore, financeSubTab } = useAppContext();

  const [productType, setProductType] = useState<SavingsProductType>('deposit');
  const [interestType, setInterestType] = useState<InterestType>('simple');
  const [principal, setPrincipal] = useState('');
  const [months, setMonths] = useState('');
  const [annualRate, setAnnualRate] = useState('');
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Restore from history
  useEffect(() => {
    if (
      pendingRestore &&
      pendingRestore.category === 'savings' &&
      financeSubTab === 'savings'
    ) {
      const payload = pendingRestore.payload as unknown as SavingsPayload;
      setProductType(payload.productType);
      setInterestType(payload.interestType);
      setPrincipal(payload.principal);
      setMonths(payload.months);
      setAnnualRate(payload.annualRate);
      setPendingRestore(null);
    }
  }, [pendingRestore, setPendingRestore, financeSubTab]);

  const isValid =
    isValidPositiveNonZero(principal) &&
    isValidPositiveNonZero(months) &&
    isValidPositiveNumber(annualRate) &&
    parseFloat(months) >= 1;

  const result = isValid
    ? calcSavings(
        productType,
        interestType,
        parseFloat(principal),
        Math.floor(parseFloat(months)),
        parseFloat(annualRate)
      )
    : null;

  // Auto-save history
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (!result) return;

    debounceRef.current = setTimeout(() => {
      const productLabel = productType === 'deposit' ? '예금' : '적금';
      const interestLabel = interestType === 'simple' ? '단리' : '복리';
      addHistory({
        category: 'savings',
        label: `${productLabel} ${interestLabel} ${months}개월 → 만기 ${formatKRW(result.maturityAmount)}원`,
        payload: {
          productType,
          interestType,
          principal,
          months,
          annualRate,
          maturityAmount: result.maturityAmount,
          totalInterest: result.totalInterest,
        } satisfies SavingsPayload,
      });
    }, 800);

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [principal, months, annualRate, productType, interestType]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium text-muted-foreground">예적금 계산</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="flex items-center justify-between">
              <Label className="text-sm">
                {productType === 'deposit' ? '예금' : '적금'}
              </Label>
              <div className="flex items-center gap-1.5">
                <span className="text-xs text-muted-foreground">예금</span>
                <Switch
                  checked={productType === 'savings'}
                  onCheckedChange={checked =>
                    setProductType(checked ? 'savings' : 'deposit')
                  }
                />
                <span className="text-xs text-muted-foreground">적금</span>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <Label className="text-sm">
                {interestType === 'simple' ? '단리' : '복리'}
              </Label>
              <div className="flex items-center gap-1.5">
                <span className="text-xs text-muted-foreground">단리</span>
                <Switch
                  checked={interestType === 'compound'}
                  onCheckedChange={checked =>
                    setInterestType(checked ? 'compound' : 'simple')
                  }
                />
                <span className="text-xs text-muted-foreground">복리</span>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <div className="space-y-1.5">
              <Label className="text-xs">
                {productType === 'deposit' ? '원금 (원)' : '월 납입액 (원)'}
              </Label>
              <Input
                type="number"
                inputMode="numeric"
                placeholder="0"
                value={principal}
                onChange={e => setPrincipal(e.target.value)}
                className="font-[Inter] text-right tabular-nums"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-xs">기간 (개월)</Label>
                <Input
                  type="number"
                  inputMode="numeric"
                  placeholder="12"
                  value={months}
                  onChange={e => setMonths(e.target.value)}
                  className="font-[Inter] text-right tabular-nums"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">연 금리 (%)</Label>
                <Input
                  type="number"
                  inputMode="decimal"
                  placeholder="3.5"
                  value={annualRate}
                  onChange={e => setAnnualRate(e.target.value)}
                  className="font-[Inter] text-right tabular-nums"
                />
              </div>
            </div>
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
              <span className="text-sm text-muted-foreground">
                {productType === 'deposit' ? '원금' : '총 납입액'}
              </span>
              <span className="font-[Inter] tabular-nums font-medium">
                {formatKRW(result.totalDeposit)}원
              </span>
            </div>
            <Separator />
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">총 이자</span>
              <span className="font-[Inter] tabular-nums font-medium text-emerald-600 dark:text-emerald-400">
                +{formatKRW(result.totalInterest)}원
              </span>
            </div>
            <Separator />
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium">만기 수령액</span>
              <span className="font-[Inter] tabular-nums font-bold text-lg">
                {formatKRW(result.maturityAmount)}원
              </span>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
