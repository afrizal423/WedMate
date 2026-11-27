import {
  initializeAppCheck,
  ReCaptchaEnterpriseProvider,
  type AppCheck,
} from 'firebase/app-check';
import { firebaseApp } from './firebase';

let appCheckInstance: AppCheck | null = null;

export function initAppCheck(): AppCheck | null {
  if (!firebaseApp) return null;
  if (appCheckInstance) return appCheckInstance;

  if (typeof self !== 'undefined' && import.meta.env.DEV) {
    (self as unknown as Record<string, unknown>).FIREBASE_APPCHECK_DEBUG_TOKEN =
      import.meta.env.VITE_APP_CHECK_DEBUG_TOKEN || true;
  }

  const siteKey = import.meta.env.VITE_RECAPTCHA_ENTERPRISE_SITE_KEY;
  if (!siteKey) {
    // In local dev without a reCAPTCHA site key yet, skip formal App Check init so the app does not crash.
    return null;
  }

  appCheckInstance = initializeAppCheck(firebaseApp, {
    provider: new ReCaptchaEnterpriseProvider(siteKey),
    isTokenAutoRefreshEnabled: true,
  });

  return appCheckInstance;
}
