import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  orderBy,
  runTransaction,
  arrayUnion,
  serverTimestamp,
} from 'firebase/firestore';
import { firestoreDb } from './firebase';
import { DEFAULT_BUDGET_CATEGORY_NAMES } from '@/constants/seed';
import type {
  BudgetCategory,
  SharedDecision,
  VendorQuote,
  WeddingTask,
  WeddingWorkspace,
  WorkspaceActivity,
  WorkspaceMember,
} from '@/types';

function requireDb() {
  if (!firestoreDb) {
    throw new Error('Cloud Firestore is not configured.');
  }
  return firestoreDb;
}

function generateInviteCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = 'WM-';
  for (let i = 0; i < 6; i += 1) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

export async function createWeddingWorkspace(params: {
  uid: string;
  email: string;
  displayName: string;
  title: string;
  weddingDate: string;
  totalBudget: number;
  guestTarget: number;
}): Promise<WeddingWorkspace> {
  const db = requireDb();
  const wsRef = doc(collection(db, 'workspaces'));
  const inviteCode = generateInviteCode();
  const now = new Date().toISOString();

  const workspace: WeddingWorkspace = {
    id: wsRef.id,
    title: params.title.trim() || `The Wedding of ${params.displayName}`,
    weddingDate: params.weddingDate,
    totalBudget: params.totalBudget,
    guestTarget: params.guestTarget,
    ownerId: params.uid,
    memberIds: [params.uid],
    inviteCode,
    isDemo: false,
    createdAt: now,
    updatedAt: now,
  };

  await setDoc(wsRef, {
    ...workspace,
    createdAtServer: serverTimestamp(),
  });

  const member: WorkspaceMember = {
    uid: params.uid,
    displayName: params.displayName,
    email: params.email,
    role: 'owner',
    joinedAt: now,
  };
  await setDoc(doc(db, 'workspaces', wsRef.id, 'members', params.uid), member);

  await setDoc(doc(db, 'invitations', inviteCode), {
    code: inviteCode,
    workspaceId: wsRef.id,
    createdBy: params.uid,
    used: false,
    createdAt: now,
  });

  await setDoc(
    doc(db, 'users', params.uid),
    {
      uid: params.uid,
      email: params.email,
      displayName: params.displayName,
      workspaceId: wsRef.id,
      createdAt: now,
    },
    { merge: true }
  );

  // Seed default budget categories
  for (const name of DEFAULT_BUDGET_CATEGORY_NAMES) {
    const catRef = doc(collection(db, 'workspaces', wsRef.id, 'budget_categories'));
    const category: BudgetCategory = {
      id: catRef.id,
      workspaceId: wsRef.id,
      name,
      allocated: 0,
      spent: 0,
      updatedAt: now,
      updatedBy: params.uid,
    };
    await setDoc(catRef, category);
  }

  await logWorkspaceActivity(wsRef.id, params.uid, params.displayName, 'workspace_created', workspace.title);
  return workspace;
}

export async function joinWorkspaceByInviteCode(params: {
  uid: string;
  email: string;
  displayName: string;
  inviteCode: string;
}): Promise<WeddingWorkspace> {
  const db = requireDb();
  const normalizedCode = params.inviteCode.trim().toUpperCase();
  if (!normalizedCode) {
    throw new Error('Please enter an invitation code.');
  }

  const inviteRef = doc(db, 'invitations', normalizedCode);
  const inviteSnap = await getDoc(inviteRef);
  if (!inviteSnap.exists()) {
    throw new Error('Invitation code not found.');
  }

  const inviteData = inviteSnap.data() as { workspaceId: string; used: boolean };
  if (inviteData.used) {
    throw new Error('This invitation code has already been used.');
  }

  const wsRef = doc(db, 'workspaces', inviteData.workspaceId);
  const now = new Date().toISOString();

  await runTransaction(db, async (tx) => {
    const freshInvite = await tx.get(inviteRef);
    if (!freshInvite.exists()) {
      throw new Error('Invitation code not found.');
    }
    const freshData = freshInvite.data() as { workspaceId: string; used: boolean };
    if (freshData.used) {
      throw new Error('This invitation code has already been used.');
    }

    // Update memberIds without reading wsRef beforehand (non-members cannot read workspaces).
    tx.update(wsRef, {
      memberIds: arrayUnion(params.uid),
      updatedAt: now,
    });
    tx.update(inviteRef, {
      used: true,
      usedBy: params.uid,
      usedAt: now,
    });
  });

  const updatedWorkspace = await fetchWorkspace(inviteData.workspaceId);
  if (!updatedWorkspace) {
    throw new Error('Target wedding workspace no longer exists.');
  }

  const member: WorkspaceMember = {
    uid: params.uid,
    displayName: params.displayName,
    email: params.email,
    role: 'partner',
    joinedAt: now,
  };
  await setDoc(doc(db, 'workspaces', updatedWorkspace.id, 'members', params.uid), member);
  await setDoc(
    doc(db, 'users', params.uid),
    {
      uid: params.uid,
      email: params.email,
      displayName: params.displayName,
      workspaceId: updatedWorkspace.id,
      createdAt: now,
    },
    { merge: true }
  );

  await logWorkspaceActivity(
    updatedWorkspace.id,
    params.uid,
    params.displayName,
    'partner_joined',
    `${params.displayName} joined the workspace`
  );

  return updatedWorkspace;
}

export async function fetchWorkspace(workspaceId: string): Promise<WeddingWorkspace | null> {
  const db = requireDb();
  const snap = await getDoc(doc(db, 'workspaces', workspaceId));
  if (!snap.exists()) return null;
  return snap.data() as WeddingWorkspace;
}

export async function updateWorkspaceDetails(
  workspaceId: string,
  updates: Partial<Pick<WeddingWorkspace, 'title' | 'weddingDate' | 'totalBudget' | 'guestTarget' | 'venueCapacity'>>
): Promise<void> {
  const db = requireDb();
  await updateDoc(doc(db, 'workspaces', workspaceId), {
    ...updates,
    updatedAt: new Date().toISOString(),
  });
}

export async function fetchWorkspaceMembers(workspaceId: string): Promise<WorkspaceMember[]> {
  const db = requireDb();
  const snap = await getDocs(collection(db, 'workspaces', workspaceId, 'members'));
  return snap.docs.map((d) => d.data() as WorkspaceMember);
}

export async function fetchBudgetCategories(workspaceId: string): Promise<BudgetCategory[]> {
  const db = requireDb();
  const snap = await getDocs(collection(db, 'workspaces', workspaceId, 'budget_categories'));
  return snap.docs.map((d) => d.data() as BudgetCategory);
}

export async function upsertBudgetCategory(category: BudgetCategory): Promise<void> {
  const db = requireDb();
  await setDoc(
    doc(db, 'workspaces', category.workspaceId, 'budget_categories', category.id),
    category
  );
}

export async function removeBudgetCategory(workspaceId: string, categoryId: string): Promise<void> {
  const db = requireDb();
  await deleteDoc(doc(db, 'workspaces', workspaceId, 'budget_categories', categoryId));
}

export async function fetchVendors(workspaceId: string): Promise<VendorQuote[]> {
  const db = requireDb();
  const snap = await getDocs(collection(db, 'workspaces', workspaceId, 'vendors'));
  return snap.docs.map((d) => d.data() as VendorQuote);
}

export async function upsertVendor(vendor: VendorQuote): Promise<void> {
  const db = requireDb();
  await setDoc(doc(db, 'workspaces', vendor.workspaceId, 'vendors', vendor.id), vendor);
}

export async function removeVendor(workspaceId: string, vendorId: string): Promise<void> {
  const db = requireDb();
  await deleteDoc(doc(db, 'workspaces', workspaceId, 'vendors', vendorId));
}

export async function fetchTasks(workspaceId: string): Promise<WeddingTask[]> {
  const db = requireDb();
  const snap = await getDocs(collection(db, 'workspaces', workspaceId, 'tasks'));
  return snap.docs.map((d) => d.data() as WeddingTask);
}

export async function upsertTask(task: WeddingTask): Promise<void> {
  const db = requireDb();
  await setDoc(doc(db, 'workspaces', task.workspaceId, 'tasks', task.id), task);
}

export async function removeTask(workspaceId: string, taskId: string): Promise<void> {
  const db = requireDb();
  await deleteDoc(doc(db, 'workspaces', workspaceId, 'tasks', taskId));
}

export async function fetchSharedDecisions(workspaceId: string): Promise<SharedDecision[]> {
  const db = requireDb();
  const q = query(
    collection(db, 'workspaces', workspaceId, 'decisions'),
    orderBy('createdAt', 'desc')
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => d.data() as SharedDecision);
}

export async function addSharedDecision(decision: SharedDecision): Promise<void> {
  const db = requireDb();
  await setDoc(doc(db, 'workspaces', decision.workspaceId, 'decisions', decision.id), decision);
}

export async function fetchWorkspaceActivities(workspaceId: string): Promise<WorkspaceActivity[]> {
  const db = requireDb();
  const q = query(
    collection(db, 'workspaces', workspaceId, 'activities'),
    orderBy('createdAt', 'desc')
  );
  const snap = await getDocs(q);
  return snap.docs.slice(0, 20).map((d) => d.data() as WorkspaceActivity);
}

export async function logWorkspaceActivity(
  workspaceId: string,
  actorUid: string,
  actorName: string,
  action: string,
  detail: string
): Promise<void> {
  const db = requireDb();
  const ref = doc(collection(db, 'workspaces', workspaceId, 'activities'));
  const entry: WorkspaceActivity = {
    id: ref.id,
    workspaceId,
    actorUid,
    actorName,
    action,
    detail,
    createdAt: new Date().toISOString(),
  };
  await setDoc(ref, entry);
}
