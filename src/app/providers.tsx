import { useEffect, type ReactNode } from 'react';
import { useAppStore } from '@/store/app.store';
import { subscribeAuthState, fetchUserProfile } from '@/services/firebase/auth.service';
import { initAppCheck } from '@/services/firebase/app-check.service';
import { loadRemoteConfigFlags } from '@/services/firebase/remote-config.service';
import { fetchWorkspace } from '@/services/firebase/firestore.service';
import {
  countPendingMutations,
  flushPendingSharedMutations,
} from '@/services/sync/sync.service';

export function AppProviders({ children }: { children: ReactNode }) {
  const setUser = useAppStore((s) => s.setUser);
  const setProfile = useAppStore((s) => s.setProfile);
  const setAuthLoading = useAppStore((s) => s.setAuthLoading);
  const setWorkspace = useAppStore((s) => s.setWorkspace);
  const setIsOnline = useAppStore((s) => s.setIsOnline);
  const setPendingSyncCount = useAppStore((s) => s.setPendingSyncCount);
  const setRemoteFlags = useAppStore((s) => s.setRemoteFlags);

  useEffect(() => {
    initAppCheck();
    void loadRemoteConfigFlags().then(setRemoteFlags);

    const unsubscribe = subscribeAuthState(async (firebaseUser) => {
      setUser(firebaseUser);
      if (!firebaseUser) {
        setProfile(null);
        setWorkspace(null);
        setAuthLoading(false);
        return;
      }

      try {
        const profile = await fetchUserProfile(firebaseUser.uid);
        setProfile(profile);
        if (profile?.workspaceId) {
          const ws = await fetchWorkspace(profile.workspaceId);
          setWorkspace(ws);
        } else {
          setWorkspace(null);
        }
      } catch {
        setProfile(null);
        setWorkspace(null);
      } finally {
        setAuthLoading(false);
      }
    });

    return unsubscribe;
  }, [setAuthLoading, setProfile, setRemoteFlags, setUser, setWorkspace]);

  useEffect(() => {
    const syncNow = async () => {
      await flushPendingSharedMutations();
      setPendingSyncCount(await countPendingMutations());
    };

    const handleOnline = () => {
      setIsOnline(true);
      void syncNow();
    };
    const handleOffline = () => {
      setIsOnline(false);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    void countPendingMutations().then(setPendingSyncCount);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [setIsOnline, setPendingSyncCount]);

  return <>{children}</>;
}
