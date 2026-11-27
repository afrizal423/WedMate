import { describe, expect, it } from 'vitest';
import { calculateBudgetSummary } from '@/utils/budget';
import { buildVendorComparison } from '@/utils/vendor';
import { formatIDR } from '@/utils/format';
import { DEMO_CATEGORIES, DEMO_VENDORS } from '@/constants/seed';

describe('Budget calculations', () => {
  it('computes allocated, spent, remaining, and utilization percentage accurately', () => {
    const summary = calculateBudgetSummary(120_000_000, DEMO_CATEGORIES);
    expect(summary.totalBudget).toBe(120_000_000);
    expect(summary.totalAllocated).toBe(120_000_000);
    expect(summary.totalSpent).toBe(25_500_000);
    expect(summary.remainingFromBudget).toBe(94_500_000);
    expect(summary.unallocatedBudget).toBe(0);
    expect(summary.utilizationPercentage).toBe(21.3);
    expect(summary.isOverBudget).toBe(false);
  });

  it('flags over-budget when spent exceeds total budget', () => {
    const summary = calculateBudgetSummary(10_000_000, [
      { allocated: 10_000_000, spent: 12_500_000 },
    ]);
    expect(summary.remainingFromBudget).toBe(-2_500_000);
    expect(summary.isOverBudget).toBe(true);
  });

  it('formats IDR currency consistently', () => {
    const formatted = formatIDR(120_000_000);
    expect(formatted).toContain('120.000.000');
  });
});

describe('Vendor comparison', () => {
  it('marks the lowest total cost vendor and calculates price per guest', () => {
    const rows = buildVendorComparison(DEMO_VENDORS, 350);
    expect(rows).toHaveLength(3);
    const lowest = rows.find((r) => r.isLowestTotal);
    expect(lowest?.id).toBe('demo-vendor-3');
    expect(lowest?.totalCost).toBe(39_000_000);
    expect(lowest?.pricePerGuest).toBe(Math.round(39_000_000 / 350));
  });
});
