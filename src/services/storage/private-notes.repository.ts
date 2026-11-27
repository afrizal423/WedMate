import { localDb } from './indexeddb';
import type { PrivateAIMessage, PrivateNote } from '@/types';

export async function listPrivateNotes(uid: string): Promise<PrivateNote[]> {
  return localDb.private_notes.where('uid').equals(uid).reverse().sortBy('updatedAt');
}

export async function createPrivateNote(
  uid: string,
  title: string,
  content: string
): Promise<PrivateNote> {
  const now = new Date().toISOString();
  const note: PrivateNote = {
    uid,
    title: title.trim() || 'Untitled Note',
    content,
    sharedToWorkspace: false,
    createdAt: now,
    updatedAt: now,
  };
  const id = await localDb.private_notes.add(note);
  return { ...note, id };
}

export async function updatePrivateNote(
  id: number,
  uid: string,
  updates: Partial<Omit<PrivateNote, 'id' | 'uid' | 'createdAt'>>
): Promise<void> {
  const existing = await localDb.private_notes.get(id);
  if (!existing || existing.uid !== uid) {
    throw new Error('Private note not found or access denied.');
  }
  await localDb.private_notes.update(id, {
    ...updates,
    updatedAt: new Date().toISOString(),
  });
}

export async function deletePrivateNote(id: number, uid: string): Promise<void> {
  const existing = await localDb.private_notes.get(id);
  if (!existing || existing.uid !== uid) {
    throw new Error('Private note not found or access denied.');
  }
  await localDb.private_notes.delete(id);
}

export async function listPrivateAIMessages(uid: string): Promise<PrivateAIMessage[]> {
  return localDb.private_ai_messages.where('uid').equals(uid).sortBy('timestamp');
}

export async function appendPrivateAIMessage(
  message: Omit<PrivateAIMessage, 'id'>
): Promise<PrivateAIMessage> {
  const id = await localDb.private_ai_messages.add(message);
  return { ...message, id };
}

export async function clearPrivateAIMessages(uid: string): Promise<void> {
  await localDb.private_ai_messages.where('uid').equals(uid).delete();
}
