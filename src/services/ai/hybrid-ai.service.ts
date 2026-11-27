import { getGenerativeModel, InferenceMode } from 'firebase/ai';
import { CLOUD_MODEL_NAME, getFirebaseAI } from './ai.service';
import { buildInferenceMetadata, mapSdkInferenceSource } from './inference-metadata';
import type { InferenceMetadata } from '@/types';

export async function runHybridPreferOnDevicePrompt(
  nonSensitivePrompt: string
): Promise<InferenceMetadata> {
  const started = performance.now();
  try {
    const ai = getFirebaseAI();
    const model = getGenerativeModel(ai, {
      mode: InferenceMode.PREFER_ON_DEVICE,
      inCloudParams: {
        model: CLOUD_MODEL_NAME,
        generationConfig: {
          temperature: 0.5,
        },
      },
    });

    const result = await model.generateContent(nonSensitivePrompt);
    const text = result.response.text();
    const actualSource = mapSdkInferenceSource(result.response.inferenceSource, 'IN_CLOUD');

    return buildInferenceMetadata({
      answer: text,
      inferenceSource: actualSource,
      requestedMode: 'PREFER_ON_DEVICE',
      success: true,
      durationMs: Math.round(performance.now() - started),
    });
  } catch (err) {
    return buildInferenceMetadata({
      answer: '',
      inferenceSource: 'IN_CLOUD',
      requestedMode: 'PREFER_ON_DEVICE',
      success: false,
      durationMs: Math.round(performance.now() - started),
      errorMessage:
        err instanceof Error ? err.message : 'Hybrid inference failed on both local and cloud.',
    });
  }
}
