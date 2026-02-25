import type { ConverterType } from '@/types';

const CONVERSION = {
  'yd-m': { factor: 0.9144, fromUnit: 'yd', toUnit: 'm' },
  'inch-cm': { factor: 2.54, fromUnit: 'in', toUnit: 'cm' },
  'oz-g': { factor: 28.3495, fromUnit: 'oz', toUnit: 'g' },
  'pyeong-m2': { factor: 3.30579, fromUnit: '평', toUnit: '㎡' },
} as const;

export function convertFromLeft(type: ConverterType, leftValue: number): number {
  return leftValue * CONVERSION[type].factor;
}

export function convertFromRight(type: ConverterType, rightValue: number): number {
  return rightValue / CONVERSION[type].factor;
}

export function getUnits(type: ConverterType): { from: string; to: string } {
  return {
    from: CONVERSION[type].fromUnit,
    to: CONVERSION[type].toUnit,
  };
}
