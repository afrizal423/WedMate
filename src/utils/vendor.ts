import type { VendorQuote } from '@/types';

export interface VendorComparisonRow extends VendorQuote {
  totalCost: number;
  pricePerGuest: number | null;
  isLowestTotal: boolean;
}

export function buildVendorComparison(
  vendors: VendorQuote[],
  guestTarget: number
): VendorComparisonRow[] {
  if (vendors.length === 0) return [];

  const withTotals = vendors.map((vendor) => {
    const base = Math.max(0, Number.isFinite(vendor.price) ? vendor.price : 0);
    const extra = Math.max(
      0,
      Number.isFinite(vendor.additionalCosts) ? vendor.additionalCosts : 0
    );
    const totalCost = base + extra;
    const pricePerGuest =
      vendor.perGuestApplicable && guestTarget > 0
        ? Math.round(totalCost / guestTarget)
        : null;

    return {
      ...vendor,
      totalCost,
      pricePerGuest,
      isLowestTotal: false,
    };
  });

  const minTotal = Math.min(...withTotals.map((v) => v.totalCost));
  return withTotals.map((row) => ({
    ...row,
    isLowestTotal: row.totalCost === minTotal,
  }));
}
