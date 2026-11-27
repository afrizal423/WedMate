import { getGenerativeModel, InferenceMode } from 'firebase/ai';
import { CLOUD_MODEL_NAME, getFirebaseAI } from './ai.service';
import { buildInferenceMetadata, mapSdkInferenceSource } from './inference-metadata';
import { buildSharedBudgetPrompt, buildVendorComparisonPrompt } from './ai-prompts';
import {
  extractJsonFromText,
  sharedBudgetResponseSchema,
  vendorComparisonAnalysisSchema,
  type SharedBudgetAnalysis,
  type VendorComparisonAnalysis,
} from './ai-schemas';
import type { InferenceMetadata } from '@/types';

function createSharedCloudModel(jsonMode = false) {
  const ai = getFirebaseAI();
  return getGenerativeModel(ai, {
    mode: InferenceMode.ONLY_IN_CLOUD,
    inCloudParams: {
      model: CLOUD_MODEL_NAME,
      generationConfig: jsonMode
        ? {
            responseMimeType: 'application/json',
            temperature: 0.4,
          }
        : {
            temperature: 0.5,
          },
    },
  });
}

export async function runSharedCloudPrompt(prompt: string): Promise<InferenceMetadata> {
  const started = performance.now();
  try {
    const model = createSharedCloudModel(false);
    const result = await model.generateContent(prompt);
    const text = result.response.text();
    const source = mapSdkInferenceSource(result.response.inferenceSource, 'IN_CLOUD');

    return buildInferenceMetadata({
      answer: text,
      inferenceSource: source,
      requestedMode: 'ONLY_IN_CLOUD',
      success: true,
      durationMs: Math.round(performance.now() - started),
    });
  } catch (err) {
    return buildInferenceMetadata({
      answer: '',
      inferenceSource: 'IN_CLOUD',
      requestedMode: 'ONLY_IN_CLOUD',
      success: false,
      durationMs: Math.round(performance.now() - started),
      errorMessage: err instanceof Error ? err.message : 'Cloud AI request failed.',
    });
  }
}

export async function analyzeSharedBudgetWithCloudAI(input: {
  totalBudget: number;
  totalAllocated: number;
  totalSpent: number;
  guestTarget: number;
  categories: Array<{ name: string; allocated: number; spent: number }>;
}): Promise<{
  metadata: InferenceMetadata;
  analysis: SharedBudgetAnalysis | null;
}> {
  const started = performance.now();
  try {
    const model = createSharedCloudModel(true);
    const prompt = buildSharedBudgetPrompt(input);
    const result = await model.generateContent(prompt);
    const raw = result.response.text();
    const source = mapSdkInferenceSource(result.response.inferenceSource, 'IN_CLOUD');

    const parsed = sharedBudgetResponseSchema.safeParse(extractJsonFromText(raw));
    if (!parsed.success) {
      return {
        metadata: buildInferenceMetadata({
          answer: raw,
          inferenceSource: source,
          requestedMode: 'ONLY_IN_CLOUD',
          success: false,
          durationMs: Math.round(performance.now() - started),
          errorMessage: 'Cloud AI returned an unexpected budget JSON format.',
        }),
        analysis: null,
      };
    }

    return {
      metadata: buildInferenceMetadata({
        answer: raw,
        inferenceSource: source,
        requestedMode: 'ONLY_IN_CLOUD',
        success: true,
        durationMs: Math.round(performance.now() - started),
      }),
      analysis: parsed.data,
    };
  } catch (err) {
    return {
      metadata: buildInferenceMetadata({
        answer: '',
        inferenceSource: 'IN_CLOUD',
        requestedMode: 'ONLY_IN_CLOUD',
        success: false,
        durationMs: Math.round(performance.now() - started),
        errorMessage: err instanceof Error ? err.message : 'Cloud AI budget analysis failed.',
      }),
      analysis: null,
    };
  }
}

export async function compareVendorsWithCloudAI(input: {
  guestTarget: number;
  vendors: Array<{
    name: string;
    category: string;
    packageName: string;
    price: number;
    additionalCosts: number;
    features: string[];
    notes: string;
  }>;
}): Promise<{
  metadata: InferenceMetadata;
  analysis: VendorComparisonAnalysis | null;
}> {
  const started = performance.now();
  try {
    const model = createSharedCloudModel(true);
    const prompt = buildVendorComparisonPrompt(input);
    const result = await model.generateContent(prompt);
    const raw = result.response.text();
    const source = mapSdkInferenceSource(result.response.inferenceSource, 'IN_CLOUD');

    const parsed = vendorComparisonAnalysisSchema.safeParse(extractJsonFromText(raw));
    if (!parsed.success) {
      return {
        metadata: buildInferenceMetadata({
          answer: raw,
          inferenceSource: source,
          requestedMode: 'ONLY_IN_CLOUD',
          success: false,
          durationMs: Math.round(performance.now() - started),
          errorMessage: 'Cloud AI returned an unexpected vendor comparison JSON format.',
        }),
        analysis: null,
      };
    }

    return {
      metadata: buildInferenceMetadata({
        answer: raw,
        inferenceSource: source,
        requestedMode: 'ONLY_IN_CLOUD',
        success: true,
        durationMs: Math.round(performance.now() - started),
      }),
      analysis: parsed.data,
    };
  } catch (err) {
    return {
      metadata: buildInferenceMetadata({
        answer: '',
        inferenceSource: 'IN_CLOUD',
        requestedMode: 'ONLY_IN_CLOUD',
        success: false,
        durationMs: Math.round(performance.now() - started),
        errorMessage: err instanceof Error ? err.message : 'Cloud AI vendor comparison failed.',
      }),
      analysis: null,
    };
  }
}
