import type { SavingsProductType, InterestType } from '@/types';

export interface SavingsResult {
  maturityAmount: number;
  totalDeposit: number;
  totalInterest: number;
}

export function calcSavings(
  productType: SavingsProductType,
  interestType: InterestType,
  principal: number,
  months: number,
  annualRate: number
): SavingsResult {
  const r = annualRate / 100;
  let maturityAmount = 0;

  if (productType === 'deposit') {
    if (interestType === 'simple') {
      maturityAmount = principal * (1 + r * months / 12);
    } else {
      maturityAmount = principal * Math.pow(1 + r / 12, months);
    }
    return {
      maturityAmount,
      totalDeposit: principal,
      totalInterest: maturityAmount - principal,
    };
  } else {
    // Savings account (적금)
    const n = months;
    if (interestType === 'simple') {
      // Korean bank standard formula for regular savings (단리)
      maturityAmount = principal * n + principal * r * n * (n + 1) / 24;
    } else {
      // Compound interest regular savings (복리)
      if (r === 0) {
        maturityAmount = principal * n;
      } else {
        const monthlyRate = r / 12;
        maturityAmount = principal * (Math.pow(1 + monthlyRate, n) - 1) / monthlyRate * (1 + monthlyRate);
      }
    }
    return {
      maturityAmount,
      totalDeposit: principal * n,
      totalInterest: maturityAmount - principal * n,
    };
  }
}
