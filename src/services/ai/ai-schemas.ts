import { z } from 'zod';

export const privatePreferenceResponseSchema = z.object({
  summary: z.string().min(1),
  preferences: z.array(z.string()).default([]),
  priorities: z.array(z.string()).default([]),
  constraints: z.array(z.string()).default([]),
});

export type PrivatePreferenceSummary = z.infer<typeof privatePreferenceResponseSchema>;

export const sharedBudgetRecommendationSchema = z.object({
  category: z.string().min(1),
  action: z.string().min(1),
});

export const sharedBudgetResponseSchema = z.object({
  summary: z.string().min(1),
  total_budget: z.number(),
  total_allocated: z.number(),
  remaining: z.number(),
  recommendations: z.array(sharedBudgetRecommendationSchema).default([]),
  warnings: z.array(z.string()).default([]),
  next_actions: z.array(z.string()).default([]),
});

export type SharedBudgetAnalysis = z.infer<typeof sharedBudgetResponseSchema>;

export const vendorComparisonAnalysisSchema = z.object({
  summary: z.string().min(1),
  trade_offs: z.array(z.string()).default([]),
  questions_for_vendors: z.array(z.string()).default([]),
  next_actions: z.array(z.string()).default([]),
});

export type VendorComparisonAnalysis = z.infer<typeof vendorComparisonAnalysisSchema>;

export function extractJsonFromText(raw: string): unknown {
  const trimmed = raw.trim();
  const fencedMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fencedMatch ? fencedMatch[1].trim() : trimmed;
  return JSON.parse(candidate);
}
