import type { BudgetCategory } from '@/types';

export interface BudgetSummary {
  totalBudget: number;
  totalAllocated: number;
  totalSpent: number;
  remainingFromBudget: number;
  unallocatedBudget: number;
  utilizationPercentage: number;
  allocationPercentage: number;
  isOverBudget: boolean;
}

export function calculateBudgetSummary(
  totalBudget: number,
  categories: Pick<BudgetCategory, 'allocated' | 'spent'>[]
): BudgetSummary {
  const safeTotal = Math.max(0, Number.isFinite(totalBudget) ? totalBudget : 0);
  const totalAllocated = categories.reduce(
    (sum, item) => sum + Math.max(0, Number.isFinite(item.allocated) ? item.allocated : 0),
    0
  );
  const totalSpent = categories.reduce(
    (sum, item) => sum + Math.max(0, Number.isFinite(item.spent) ? item.spent : 0),
    0
  );

  const remainingFromBudget = safeTotal - totalSpent;
  const unallocatedBudget = safeTotal - totalAllocated;
  const utilizationPercentage =
    safeTotal > 0 ? Math.round((totalSpent / safeTotal) * 1000) / 10 : 0;
  const allocationPercentage =
    safeTotal > 0 ? Math.round((totalAllocated / safeTotal) * 1000) / 10 : 0;

  return {
    totalBudget: safeTotal,
    totalAllocated,
    totalSpent,
    remainingFromBudget,
    unallocatedBudget,
    utilizationPercentage,
    allocationPercentage,
    isOverBudget: totalSpent > safeTotal,
  };
}
