export interface LoanResult {
  monthlyPayment: number;
  totalRepayment: number;
  totalInterest: number;
}

export function calcLoanEqualPayment(
  principal: number,
  annualRate: number,
  months: number
): LoanResult {
  const r = annualRate / 100 / 12; // monthly rate
  let monthlyPayment: number;

  if (r === 0) {
    monthlyPayment = principal / months;
  } else {
    const pow = Math.pow(1 + r, months);
    monthlyPayment = principal * (r * pow) / (pow - 1);
  }

  const totalRepayment = monthlyPayment * months;
  return {
    monthlyPayment,
    totalRepayment,
    totalInterest: totalRepayment - principal,
  };
}
