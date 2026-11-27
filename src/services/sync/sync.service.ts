import { doc, getDoc, setDoc, updateDoc, deleteDoc } from 'firebase/firestore';
import { firestoreDb } from '@/services/firebase/firebase';
import { localDb } from '@/services/storage/indexeddb';
import type { PendingSharedMutation } from '@/types';

export async function enqueueSharedMutation(
  mutation: Omit<PendingSharedMutation, 'id' | 'status'>
): Promise<number> {
  // Prevent duplicate pending writes for the same document and collection
  const existing = await localDb.pending_shared_mutations
    .where('workspaceId')
    .equals(mutation.workspaceId)
    .and(
      (item) =>
        item.collection === mutation.collection &&
        item.docId === mutation.docId &&
        item.status === 'pending'
    )
    .first();

  if (existing?.id) {
    await localDb.pending_shared_mutations.update(existing.id, {
      operation: mutation.operation,
      payload: mutation.payload,
      clientTimestamp: mutation.clientTimestamp,
    });
    return existing.id;
  }

  return localDb.pending_shared_mutations.add({
    ...mutation,
    status: 'pending',
  });
}

export async function countPendingMutations(): Promise<number> {
  return localDb.pending_shared_mutations.where('status').equals('pending').count();
}

export async function flushPendingSharedMutations(): Promise<{
  synced: number;
  conflicts: number;
  failed: number;
}> {
  if (!firestoreDb || (typeof navigator !== 'undefined' && !navigator.onLine)) {
    return { synced: 0, conflicts: 0, failed: 0 };
  }

  const pending = await localDb.pending_shared_mutations
    .where('status')
    .equals('pending')
    .sortBy('clientTimestamp');

  let synced = 0;
  let conflicts = 0;
  let failed = 0;

  for (const item of pending) {
    if (!item.id) continue;
    try {
      const targetRef =
        item.collection === 'workspace'
          ? doc(firestoreDb, 'workspaces', item.workspaceId)
          : doc(firestoreDb, 'workspaces', item.workspaceId, item.collection, item.docId);

      // Conservative conflict check: never overwrite newer shared server data silently
      if (item.operation === 'update' || item.operation === 'set') {
        const snap = await getDoc(targetRef);
        if (snap.exists()) {
          const remote = snap.data() as { updatedAt?: string };
          if (remote.updatedAt && remote.updatedAt > item.clientTimestamp) {
            await localDb.pending_shared_mutations.update(item.id, {
              status: 'conflict',
              errorMessage: `Server has newer data (${remote.updatedAt}) than local change (${item.clientTimestamp}).`,
            });
            conflicts += 1;
            continue;
          }
        }
      }

      if (item.operation === 'delete') {
        await deleteDoc(targetRef);
      } else if (item.operation === 'update') {
        await updateDoc(targetRef, item.payload);
      } else {
        await setDoc(targetRef, item.payload, { merge: true });
      }

      await localDb.pending_shared_mutations.delete(item.id);
      synced += 1;
    } catch (err) {
      await localDb.pending_shared_mutations.update(item.id, {
        status: 'failed',
        errorMessage: err instanceof Error ? err.message : 'Sync failed.',
      });
      failed += 1;
    }
  }

  return { synced, conflicts, failed };
}
