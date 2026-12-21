import { PROJECT_INFO } from '@/config/building.config';

export function formatMnt(amount: number): string {
  const rounded = Math.round(amount);
  return `${rounded.toLocaleString('en-US')}₮`;
}

export function formatArea(areaSqm: number): string {
  return Number.isInteger(areaSqm) ? `${areaSqm.toFixed(1)} м²` : `${areaSqm} м²`;
}

export function calculateStartingEstimate(areaSqm: number) {
  const safeArea = Number.isFinite(areaSqm) && areaSqm > 0 ? areaSqm : 0;
  const totalPrice = safeArea * PROJECT_INFO.pricing.startingPricePerSqm;
  const downPayment50 = totalPrice * 0.5;
  const remaining50 = totalPrice - downPayment50;
  return {
    areaSqm: safeArea,
    totalPrice,
    downPayment50,
    remaining50,
  };
}
