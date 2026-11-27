import Dexie, { type Table } from 'dexie';
import type {
  PendingSharedMutation,
  PrivateAIMessage,
  PrivateNote,
  PrivatePreference,
} from '@/types';

class WedMateDatabase extends Dexie {
  private_notes!: Table<PrivateNote, number>;
  private_preferences!: Table<PrivatePreference, number>;
  private_ai_messages!: Table<PrivateAIMessage, number>;
  pending_shared_mutations!: Table<PendingSharedMutation, number>;

  constructor() {
    super('wedmate_local_db');
    this.version(1).stores({
      private_notes: '++id, uid, updatedAt, sharedToWorkspace',
      private_preferences: '++id, uid, category, priority',
      private_ai_messages: '++id, uid, timestamp',
      pending_shared_mutations: '++id, workspaceId, collection, status, clientTimestamp',
    });
  }
}

export const localDb = new WedMateDatabase();
