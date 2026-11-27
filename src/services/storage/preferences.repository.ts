import { localDb } from './indexeddb';
import type { PrivatePreference } from '@/types';

export async function listPrivatePreferences(uid: string): Promise<PrivatePreference[]> {
  return localDb.private_preferences.where('uid').equals(uid).reverse().sortBy('createdAt');
}

export async function savePrivatePreference(
  uid: string,
  input: Omit<PrivatePreference, 'id' | 'uid' | 'createdAt'>
): Promise<PrivatePreference> {
  const item: PrivatePreference = {
    ...input,
    uid,
    createdAt: new Date().toISOString(),
  };
  const id = await localDb.private_preferences.add(item);
  return { ...item, id };
}

export async function deletePrivatePreference(id: number, uid: string): Promise<void> {
  const existing = await localDb.private_preferences.get(id);
  if (!existing || existing.uid !== uid) {
    throw new Error('Private preference not found or access denied.');
  }
  await localDb.private_preferences.delete(id);
}
