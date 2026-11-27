import { getAI, GoogleAIBackend, type AI } from 'firebase/ai';
import { firebaseApp } from '@/services/firebase/firebase';

export const CLOUD_MODEL_NAME = 'gemini-3-flash-preview';

let aiInstance: AI | null = null;

export function getFirebaseAI(): AI {
  if (!firebaseApp) {
    throw new Error(
      'Firebase is not configured. Please provide VITE_FIREBASE_* environment variables.'
    );
  }
  if (!aiInstance) {
    aiInstance = getAI(firebaseApp, {
      backend: new GoogleAIBackend(),
      useLimitedUseAppCheckTokens: true,
    });
  }
  return aiInstance;
}

export type LocalModelReadiness =
  | 'available'
  | 'downloadable'
  | 'downloading'
  | 'unavailable'
  | 'unsupported_browser';

export async function checkLocalModelReadiness(): Promise<{
  status: LocalModelReadiness;
  detail: string;
}> {
  if (typeof window === 'undefined') {
    return { status: 'unsupported_browser', detail: 'Not running in a browser environment.' };
  }

  const languageModelApi = (
    window as unknown as {
      LanguageModel?: { availability?: () => Promise<string> };
    }
  ).LanguageModel;

  if (!languageModelApi || typeof languageModelApi.availability !== 'function') {
    return {
      status: 'unsupported_browser',
      detail:
        'Chrome Prompt API (window.LanguageModel) is not detected. Private on-device AI requires Chrome Desktop with Gemini Nano enabled.',
    };
  }

  try {
    const availability = await languageModelApi.availability();
    if (availability === 'available') {
      return { status: 'available', detail: 'Gemini Nano on-device model is ready.' };
    }
    if (availability === 'downloadable') {
      return {
        status: 'downloadable',
        detail: 'On-device model can be downloaded after a user click.',
      };
    }
    if (availability === 'downloading') {
      return { status: 'downloading', detail: 'On-device model is currently downloading.' };
    }
    return {
      status: 'unavailable',
      detail: 'On-device model is unavailable on this device or profile.',
    };
  } catch (err) {
    return {
      status: 'unavailable',
      detail:
        err instanceof Error
          ? err.message
          : 'Unable to query on-device model readiness.',
    };
  }
}
