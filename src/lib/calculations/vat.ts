import { VAT_RATE } from '@/lib/constants';

export interface VatResult {
  supplyPrice: number;
  vatAmount: number;
  total: number;
}

export function calcVatFromSupply(supplyPrice: number): VatResult {
  const vatAmount = supplyPrice * VAT_RATE;
  return {
    supplyPrice,
    vatAmount,
    total: supplyPrice + vatAmount,
  };
}

export function calcVatFromTotal(total: number): VatResult {
  const supplyPrice = total / (1 + VAT_RATE);
  const vatAmount = total - supplyPrice;
  return {
    supplyPrice,
    vatAmount,
    total,
  };
}
