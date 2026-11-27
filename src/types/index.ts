export type Language = 'en' | 'id';

export type InferenceSource = 'ON_DEVICE' | 'IN_CLOUD';
export type RequestedInferenceMode =
  | 'ONLY_ON_DEVICE'
  | 'ONLY_IN_CLOUD'
  | 'PREFER_ON_DEVICE';

export interface InferenceMetadata {
  answer: string;
  inferenceSource: InferenceSource;
  requestedMode: RequestedInferenceMode;
  timestamp: string;
  success: boolean;
  durationMs?: number;
  errorMessage?: string;
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  workspaceId: string | null;
  createdAt: string;
}

export interface WorkspaceMember {
  uid: string;
  displayName: string;
  email: string;
  role: 'owner' | 'partner';
  joinedAt: string;
}

export interface WeddingWorkspace {
  id: string;
  title: string;
  weddingDate: string;
  totalBudget: number;
  guestTarget: number;
  venueCapacity?: number;
  ownerId: string;
  memberIds: string[];
  inviteCode?: string;
  isDemo?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface BudgetCategory {
  id: string;
  workspaceId: string;
  name: string;
  allocated: number;
  spent: number;
  notes?: string;
  updatedAt: string;
  updatedBy: string;
}

export interface VendorQuote {
  id: string;
  workspaceId: string;
  name: string;
  category: string;
  packageName: string;
  price: number;
  additionalCosts: number;
  description: string;
  features: string[];
  notes: string;
  perGuestApplicable: boolean;
  updatedAt: string;
  updatedBy: string;
}

export type TaskStatus = 'pending' | 'in_progress' | 'completed';
export type TaskPriority = 'low' | 'medium' | 'high';

export interface WeddingTask {
  id: string;
  workspaceId: string;
  title: string;
  description?: string;
  dueDate: string;
  status: TaskStatus;
  priority: TaskPriority;
  assignedTo?: string;
  assignedName?: string;
  updatedAt: string;
  updatedBy: string;
}

export interface SharedDecision {
  id: string;
  workspaceId: string;
  title: string;
  summary: string;
  approvedByUid: string;
  approvedByName: string;
  source: 'private_share' | 'shared_ai' | 'manual';
  createdAt: string;
}

export interface WorkspaceActivity {
  id: string;
  workspaceId: string;
  actorUid: string;
  actorName: string;
  action: string;
  detail: string;
  createdAt: string;
}

export interface PrivateNote {
  id?: number;
  uid: string;
  title: string;
  content: string;
  aiSummary?: string;
  extractedPreferences?: string[];
  extractedPriorities?: string[];
  extractedConstraints?: string[];
  sharedToWorkspace?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PrivatePreference {
  id?: number;
  uid: string;
  label: string;
  category: string;
  priority: 'must_have' | 'nice_to_have' | 'flexible';
  notes: string;
  createdAt: string;
}

export interface PrivateAIMessage {
  id?: number;
  uid: string;
  role: 'user' | 'assistant';
  content: string;
  inferenceSource?: InferenceSource;
  timestamp: string;
}

export interface PendingSharedMutation {
  id?: number;
  workspaceId: string;
  collection: 'budget_categories' | 'vendors' | 'tasks' | 'decisions' | 'workspace';
  operation: 'set' | 'update' | 'delete';
  docId: string;
  payload: Record<string, unknown>;
  clientTimestamp: string;
  status: 'pending' | 'syncing' | 'conflict' | 'failed';
  errorMessage?: string;
}
