import { getGenerativeModel, InferenceMode } from 'firebase/ai';
import { getFirebaseAI } from './ai.service';
import { buildInferenceMetadata, mapSdkInferenceSource } from './inference-metadata';
import { buildPrivateChatPrompt, buildPrivateSummaryPrompt } from './ai-prompts';
import {
  extractJsonFromText,
  privatePreferenceResponseSchema,
  type PrivatePreferenceSummary,
} from './ai-schemas';
import type { InferenceMetadata } from '@/types';

function createPrivateOnDeviceModel() {
  const ai = getFirebaseAI();
  return getGenerativeModel(ai, {
    mode: InferenceMode.ONLY_ON_DEVICE,
  });
}

export async function initializePrivateDeviceModel(
  onDownloadProgress?: (progress: number) => void
): Promise<void> {
  const model = createPrivateOnDeviceModel();
  await model.initializeDeviceModel(onDownloadProgress);
}

export async function runPrivateOnDevicePrompt(
  prompt: string,
  recentHistory: Array<{ role: 'user' | 'assistant'; content: string }> = []
): Promise<InferenceMetadata> {
  const started = performance.now();
  try {
    const model = createPrivateOnDeviceModel();
    const packedPrompt = buildPrivateChatPrompt(prompt, recentHistory);
    const result = await model.generateContent(packedPrompt);
    const text = result.response.text();
    const source = mapSdkInferenceSource(result.response.inferenceSource, 'ON_DEVICE');

    return buildInferenceMetadata({
      answer: text,
      inferenceSource: source,
      requestedMode: 'ONLY_ON_DEVICE',
      success: true,
      durationMs: Math.round(performance.now() - started),
    });
  } catch (err) {
    // Private AI must never silently fall back to cloud.
    const message =
      err instanceof Error
        ? err.message
        : 'On-device inference is unavailable on this browser or device.';
    return buildInferenceMetadata({
      answer: '',
      inferenceSource: 'ON_DEVICE',
      requestedMode: 'ONLY_ON_DEVICE',
      success: false,
      durationMs: Math.round(performance.now() - started),
      errorMessage: `Private AI requires supported on-device inference (ONLY_ON_DEVICE). Your input has been preserved. Detail: ${message}`,
    });
  }
}

export async function summarizePrivateNoteOnDevice(
  noteContent: string,
  contextNotes: string[] = []
): Promise<{
  metadata: InferenceMetadata;
  structured: PrivatePreferenceSummary | null;
}> {
  const started = performance.now();
  try {
    const model = createPrivateOnDeviceModel();
    const prompt = buildPrivateSummaryPrompt(noteContent, contextNotes);
    const result = await model.generateContent(prompt);
    const rawText = result.response.text();
    const source = mapSdkInferenceSource(result.response.inferenceSource, 'ON_DEVICE');

    let structured: PrivatePreferenceSummary | null = null;
    try {
      const parsedJson = extractJsonFromText(rawText);
      const validated = privatePreferenceResponseSchema.safeParse(parsedJson);
      if (validated.success) {
        structured = validated.data;
      }
    } catch {
      structured = {
        summary: rawText.trim(),
        preferences: [],
        priorities: [],
        constraints: [],
      };
    }

    return {
      metadata: buildInferenceMetadata({
        answer: rawText,
        inferenceSource: source,
        requestedMode: 'ONLY_ON_DEVICE',
        success: true,
        durationMs: Math.round(performance.now() - started),
      }),
      structured,
    };
  } catch (err) {
    const message =
      err instanceof Error
        ? err.message
        : 'On-device inference is unavailable on this browser or device.';
    return {
      metadata: buildInferenceMetadata({
        answer: '',
        inferenceSource: 'ON_DEVICE',
        requestedMode: 'ONLY_ON_DEVICE',
        success: false,
        durationMs: Math.round(performance.now() - started),
        errorMessage: `Private AI requires supported on-device inference (ONLY_ON_DEVICE). Your note was not sent to the cloud. Detail: ${message}`,
      }),
      structured: null,
    };
  }
}
