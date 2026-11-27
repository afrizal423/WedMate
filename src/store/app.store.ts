import { create } from 'zustand';
import type { User } from 'firebase/auth';
import type { Language, UserProfile, WeddingWorkspace } from '@/types';
import type { WedMateRemoteFlags } from '@/services/firebase/remote-config.service';

interface AppState {
  user: User | null;
  profile: UserProfile | null;
  authLoading: boolean;
  workspace: WeddingWorkspace | null;
  language: Language;
  isOnline: boolean;
  pendingSyncCount: number;
  remoteFlags: WedMateRemoteFlags;
  setUser: (user: User | null) => void;
  setProfile: (profile: UserProfile | null) => void;
  setAuthLoading: (loading: boolean) => void;
  setWorkspace: (workspace: WeddingWorkspace | null) => void;
  setLanguage: (lang: Language) => void;
  setIsOnline: (online: boolean) => void;
  setPendingSyncCount: (count: number) => void;
  setRemoteFlags: (flags: WedMateRemoteFlags) => void;
}

export const useAppStore = create<AppState>((set) => ({
  user: null,
  profile: null,
  authLoading: true,
  workspace: null,
  language: 'en',
  isOnline: typeof navigator !== 'undefined' ? navigator.onLine : true,
  pendingSyncCount: 0,
  remoteFlags: {
    aiEnabled: true,
    privateAiEnabled: true,
    defaultAiMode: 'PREFER_ON_DEVICE',
    announcementBanner: '',
  },
  setUser: (user) => set({ user }),
  setProfile: (profile) => set({ profile }),
  setAuthLoading: (authLoading) => set({ authLoading }),
  setWorkspace: (workspace) => set({ workspace }),
  setLanguage: (language) => set({ language }),
  setIsOnline: (isOnline) => set({ isOnline }),
  setPendingSyncCount: (pendingSyncCount) => set({ pendingSyncCount }),
  setRemoteFlags: (remoteFlags) => set({ remoteFlags }),
}));
