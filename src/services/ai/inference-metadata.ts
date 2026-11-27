import { InferenceSource as SdkInferenceSource } from 'firebase/ai';
import type {
  InferenceMetadata,
  InferenceSource,
  RequestedInferenceMode,
} from '@/types';

export function mapSdkInferenceSource(
  sdkSource: SdkInferenceSource | undefined,
  fallback: InferenceSource
): InferenceSource {
  if (sdkSource === SdkInferenceSource.ON_DEVICE) return 'ON_DEVICE';
  if (sdkSource === SdkInferenceSource.IN_CLOUD) return 'IN_CLOUD';
  return fallback;
}

export function buildInferenceMetadata(params: {
  answer: string;
  inferenceSource: InferenceSource;
  requestedMode: RequestedInferenceMode;
  success: boolean;
  durationMs?: number;
  errorMessage?: string;
}): InferenceMetadata {
  return {
    answer: params.answer,
    inferenceSource: params.inferenceSource,
    requestedMode: params.requestedMode,
    timestamp: new Date().toISOString(),
    success: params.success,
    durationMs: params.durationMs,
    errorMessage: params.errorMessage,
  };
}
