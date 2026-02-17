import { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { useAppContext } from '@/context/AppContext';
import { calcLoanEqualPayment } from '@/lib/calculations/loan';
import { formatKRW, isValidPositiveNonZero, isValidPositiveNumber } from '@/lib/utils';
import type { LoanPayload } from '@/types';

export function LoanCalculator() {
  const { addHistory, pendingRestore, setPendingRestore, financeSubTab } = useAppContext();

  const [principal, setPrincipal] = useState('');
  const [annualRate, setAnnualRate] = useState('');
  const [months, setMonths] = useState('');
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Restore from history
  useEffect(() => {
    if (
      pendingRestore &&
      pendingRestore.category === 'loan' &&
      financeSubTab === 'loan'
    ) {
      const payload = pendingRestore.payload as unknown as LoanPayload;
      setPrincipal(payload.principal);
      setAnnualRate(payload.annualRate);
      setMonths(payload.months);
      setPendingRestore(null);
    }
  }, [pendingRestore, setPendingRestore, financeSubTab]);

  const isValid =
    isValidPositiveNonZero(principal) &&
    isValidPositiveNumber(annualRate) &&
    isValidPositiveNonZero(months) &&
    parseFloat(months) >= 1;

  const result = isValid
    ? calcLoanEqualPayment(
        parseFloat(principal),
        parseFloat(annualRate),
        Math.floor(parseFloat(months))
      )
    : null;

  // Auto-save history
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (!result) return;

    debounceRef.current = setTimeout(() => {
      addHistory({
        category: 'loan',
        label: `원금 ${formatKRW(parseFloat(principal))}원 × ${months}개월 → 월 ${formatKRW(result.monthlyPayment)}원`,
        payload: {
          principal,
          annualRate,
          months,
          repaymentType: 'equal-payment',
          monthlyPayment: result.monthlyPayment,
          totalRepayment: result.totalRepayment,
          totalInterest: result.totalInterest,
        } satisfies LoanPayload,
      });
    }, 800);

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [principal, annualRate, months]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium text-muted-foreground">대출 계산</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="space-y-1.5">
            <Label className="text-xs">대출 원금 (원)</Label>
            <Input
              type="number"
              inputMode="numeric"
              placeholder="100000000"
              value={principal}
              onChange={e => setPrincipal(e.target.value)}
              className="font-[Inter] text-right tabular-nums"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs">연 금리 (%)</Label>
              <Input
                type="number"
                inputMode="decimal"
                placeholder="5.0"
                value={annualRate}
                onChange={e => setAnnualRate(e.target.value)}
                className="font-[Inter] text-right tabular-nums"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">대출 기간 (개월)</Label>
              <Input
                type="number"
                inputMode="numeric"
                placeholder="12"
                value={months}
                onChange={e => setMonths(e.target.value)}
                className="font-[Inter] text-right tabular-nums"
              />
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs text-muted-foreground bg-muted/50 rounded-md px-3 py-2">
            <span>상환 방식: 원리금균등상환</span>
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
              <span className="text-sm font-medium">월 납입금</span>
              <span className="font-[Inter] tabular-nums font-bold text-lg">
                {formatKRW(result.monthlyPayment)}원
              </span>
            </div>
            <Separator />
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">총 상환액</span>
              <span className="font-[Inter] tabular-nums font-medium">
                {formatKRW(result.totalRepayment)}원
              </span>
            </div>
            <Separator />
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">총 이자</span>
              <span className="font-[Inter] tabular-nums font-medium text-rose-600 dark:text-rose-400">
                {formatKRW(result.totalInterest)}원
              </span>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
