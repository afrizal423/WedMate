import { useCallback, useEffect, useState } from 'react';
import { useAppStore } from '@/store/app.store';
import {
  fetchBudgetCategories,
  fetchSharedDecisions,
  fetchTasks,
  fetchVendors,
  fetchWorkspaceActivities,
  fetchWorkspaceMembers,
} from '@/services/firebase/firestore.service';
import {
  DEMO_CATEGORIES,
  DEMO_TASKS,
  DEMO_VENDORS,
  DEMO_WORKSPACE,
} from '@/constants/seed';
import type {
  BudgetCategory,
  SharedDecision,
  VendorQuote,
  WeddingTask,
  WeddingWorkspace,
  WorkspaceActivity,
  WorkspaceMember,
} from '@/types';

export interface WorkspaceDataState {
  workspace: WeddingWorkspace;
  isDemo: boolean;
  members: WorkspaceMember[];
  categories: BudgetCategory[];
  vendors: VendorQuote[];
  tasks: WeddingTask[];
  decisions: SharedDecision[];
  activities: WorkspaceActivity[];
  loading: boolean;
  error: string | null;
  reload: () => Promise<void>;
  setLocalCategories: React.Dispatch<React.SetStateAction<BudgetCategory[]>>;
  setLocalVendors: React.Dispatch<React.SetStateAction<VendorQuote[]>>;
  setLocalTasks: React.Dispatch<React.SetStateAction<WeddingTask[]>>;
  setLocalWorkspace: React.Dispatch<React.SetStateAction<WeddingWorkspace>>;
  resetDemoData: () => void;
}

export function useWorkspaceData(): WorkspaceDataState {
  const activeWorkspace = useAppStore((s) => s.workspace);
  const isDemo = !activeWorkspace;

  const [localWorkspace, setLocalWorkspace] = useState<WeddingWorkspace>(DEMO_WORKSPACE);
  const [members, setMembers] = useState<WorkspaceMember[]>([]);
  const [categories, setCategories] = useState<BudgetCategory[]>(DEMO_CATEGORIES);
  const [vendors, setVendors] = useState<VendorQuote[]>(DEMO_VENDORS);
  const [tasks, setTasks] = useState<WeddingTask[]>(DEMO_TASKS);
  const [decisions, setDecisions] = useState<SharedDecision[]>([]);
  const [activities, setActivities] = useState<WorkspaceActivity[]>([]);
  const [loading, setLoading] = useState<boolean>(Boolean(activeWorkspace));
  const [error, setError] = useState<string | null>(null);

  const resetDemoData = useCallback(() => {
    setLocalWorkspace(DEMO_WORKSPACE);
    setCategories(DEMO_CATEGORIES);
    setVendors(DEMO_VENDORS);
    setTasks(DEMO_TASKS);
    setDecisions([]);
    setActivities([]);
  }, []);

  const reload = useCallback(async () => {
    if (!activeWorkspace) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const [m, c, v, t, d, a] = await Promise.all([
        fetchWorkspaceMembers(activeWorkspace.id),
        fetchBudgetCategories(activeWorkspace.id),
        fetchVendors(activeWorkspace.id),
        fetchTasks(activeWorkspace.id),
        fetchSharedDecisions(activeWorkspace.id),
        fetchWorkspaceActivities(activeWorkspace.id),
      ]);
      setLocalWorkspace(activeWorkspace);
      setMembers(m);
      setCategories(c);
      setVendors(v);
      setTasks(t);
      setDecisions(d);
      setActivities(a);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load workspace data.');
    } finally {
      setLoading(false);
    }
  }, [activeWorkspace]);

  useEffect(() => {
    void reload();
  }, [reload]);

  return {
    workspace: activeWorkspace ?? localWorkspace,
    isDemo,
    members,
    categories,
    vendors,
    tasks,
    decisions,
    activities,
    loading,
    error,
    reload,
    setLocalCategories: setCategories,
    setLocalVendors: setVendors,
    setLocalTasks: setTasks,
    setLocalWorkspace,
    resetDemoData,
  };
}
