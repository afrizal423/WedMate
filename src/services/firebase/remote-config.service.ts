import {
  getRemoteConfig,
  fetchAndActivate,
  getBoolean,
  getString,
  type RemoteConfig,
} from 'firebase/remote-config';
import { firebaseApp } from './firebase';

export interface WedMateRemoteFlags {
  aiEnabled: boolean;
  privateAiEnabled: boolean;
  defaultAiMode: 'PREFER_ON_DEVICE' | 'ONLY_IN_CLOUD';
  announcementBanner: string;
}

const DEFAULT_FLAGS: WedMateRemoteFlags = {
  aiEnabled: true,
  privateAiEnabled: true,
  defaultAiMode: 'PREFER_ON_DEVICE',
  announcementBanner: '',
};

let rcInstance: RemoteConfig | null = null;

export async function loadRemoteConfigFlags(): Promise<WedMateRemoteFlags> {
  if (!firebaseApp) return DEFAULT_FLAGS;

  try {
    if (!rcInstance) {
      rcInstance = getRemoteConfig(firebaseApp);
      rcInstance.settings.minimumFetchIntervalMillis = import.meta.env.DEV ? 60_000 : 3_600_000;
      rcInstance.defaultConfig = {
        ai_enabled: true,
        private_ai_enabled: true,
        default_ai_mode: 'PREFER_ON_DEVICE',
        announcement_banner: '',
      };
    }

    await fetchAndActivate(rcInstance);
    const mode = getString(rcInstance, 'default_ai_mode');
    return {
      aiEnabled: getBoolean(rcInstance, 'ai_enabled'),
      privateAiEnabled: getBoolean(rcInstance, 'private_ai_enabled'),
      defaultAiMode: mode === 'ONLY_IN_CLOUD' ? 'ONLY_IN_CLOUD' : 'PREFER_ON_DEVICE',
      announcementBanner: getString(rcInstance, 'announcement_banner'),
    };
  } catch {
    return DEFAULT_FLAGS;
  }
}
