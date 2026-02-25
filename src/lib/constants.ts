export const STORAGE_KEYS = {
  HISTORY: 'atelier-history',
  DDAY: 'atelier-dday',
  THEME: 'atelier-theme',
} as const;

export const VAT_RATE = 0.1;
export const MAX_HISTORY_ITEMS = 20;

export const PRECISION_OPTIONS = [
  { label: '0자리', value: 0 },
  { label: '1자리', value: 1 },
  { label: '2자리', value: 2 },
  { label: '3자리', value: 3 },
  { label: '4자리', value: 4 },
] as const;

export const CONVERTER_TYPES = [
  { label: '야드 ↔ 미터', value: 'yd-m' as const, fromUnit: 'yd', toUnit: 'm' },
  { label: '인치 ↔ 센티미터', value: 'inch-cm' as const, fromUnit: 'in', toUnit: 'cm' },
  { label: '온스 ↔ 그램', value: 'oz-g' as const, fromUnit: 'oz', toUnit: 'g' },
  { label: '평 ↔ 제곱미터', value: 'pyeong-m2' as const, fromUnit: '평', toUnit: '㎡' },
] as const;

export const HISTORY_CATEGORY_LABELS: Record<string, string> = {
  converter: '단위변환',
  vat: '부가세',
  savings: '예적금',
  loan: '대출',
};
