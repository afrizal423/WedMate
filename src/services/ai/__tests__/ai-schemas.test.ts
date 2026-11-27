import { describe, expect, it } from 'vitest';
import {
  extractJsonFromText,
  privatePreferenceResponseSchema,
  sharedBudgetResponseSchema,
  vendorComparisonAnalysisSchema,
} from '@/services/ai/ai-schemas';

describe('AI response Zod schemas', () => {
  it('validates private preference JSON', () => {
    const raw = `\`\`\`json
    {
      "summary": "Elegant and simple wedding",
      "preferences": ["Elegant decoration"],
      "priorities": ["Catering"],
      "constraints": ["Control decoration expenses"]
    }
    \`\`\``;
    const parsed = privatePreferenceResponseSchema.safeParse(extractJsonFromText(raw));
    expect(parsed.success).toBe(true);
  });

  it('validates shared budget JSON', () => {
    const parsed = sharedBudgetResponseSchema.safeParse({
      summary: 'Budget is on track',
      total_budget: 120_000_000,
      total_allocated: 100_000_000,
      remaining: 20_000_000,
      recommendations: [{ category: 'Decoration', action: 'Review optional floral add-ons' }],
      warnings: [],
      next_actions: ['Confirm catering tasting'],
    });
    expect(parsed.success).toBe(true);
  });

  it('validates vendor comparison JSON', () => {
    const parsed = vendorComparisonAnalysisSchema.safeParse({
      summary: 'Sample Catering C has the lowest total cost.',
      trade_offs: ['Lower base price but higher setup fee'],
      questions_for_vendors: ['Are service charges included?'],
      next_actions: ['Schedule tasting'],
    });
    expect(parsed.success).toBe(true);
  });
});
