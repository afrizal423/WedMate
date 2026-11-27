# WedMate — System Architecture

## 1. Architectural Principle: Strict Privacy Isolation

WedMate enforces a hard boundary between **Private Space** and **Shared Workspace**:

| Boundary | Storage | AI Inference Mode | Cloud Access | Partner Access |
|---|---|---|---|---|
| **Private Space** | Local IndexedDB (Dexie) | `ONLY_ON_DEVICE` | Never sent to Firestore or Cloud AI | Never accessible by partner |
| **Shared Workspace** | Cloud Firestore + offline queue | `ONLY_IN_CLOUD` | Shared workspace data only | Both active members (max 2) |
| **General Assistant** | Ephemeral / scope-tagged | `PREFER_ON_DEVICE` | Non-sensitive prompts only | Discloses actual `ON_DEVICE` or `IN_CLOUD` |

## 2. Technology Stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS, Lucide Icons, React Router, React Hook Form, Zod, Zustand, Recharts, date-fns
- **Firebase:** Firebase Auth, Cloud Firestore, Firebase AI Logic (`firebase/ai`), Firebase App Check, Firebase Remote Config, Firebase Hosting
- **Offline:** Dexie.js (IndexedDB) + Vite PWA plugin
- **Testing:** Vitest + React Testing Library

## 3. Directory Structure

```text
src/
  app/            # App shell, router, providers
  components/     # Reusable UI, layout, domain components
  pages/          # Route pages (Landing, Auth, Onboarding, Dashboard, Private, Shared, Budget, Vendors, Tasks, Settings, AI Lab)
  services/
    firebase/     # Firebase app, auth, firestore, app-check, remote-config
    ai/           # Private, Shared, Hybrid AI services, prompts, Zod schemas, inference metadata
    storage/      # Dexie IndexedDB database and repositories
    sync/         # Offline shared mutation queue & connectivity sync
  hooks/          # Custom React hooks
  store/          # Zustand stores (auth/workspace/i18n/sync state)
  types/          # Shared TypeScript interfaces
  utils/          # Deterministic currency, budget, vendor, and date helpers
  constants/      # Default categories, seed data, i18n dictionaries
  styles/         # Design tokens and global styles
```

## 4. Firestore Data Model

- `users/{uid}` — user profile and active `workspaceId`
- `workspaces/{workspaceId}` — wedding metadata (`title`, `weddingDate`, `totalBudget`, `guestTarget`, `memberIds` max 2, `ownerId`)
- `workspaces/{workspaceId}/members/{uid}` — member profile and role
- `workspaces/{workspaceId}/budget_categories/{categoryId}` — allocated & actual spending categories
- `workspaces/{workspaceId}/vendors/{vendorId}` — manual vendor quotations
- `workspaces/{workspaceId}/tasks/{taskId}` — shared planning tasks
- `workspaces/{workspaceId}/decisions/{decisionId}` — approved shared decisions / shared preference summaries
- `workspaces/{workspaceId}/activities/{activityId}` — couple activity log
- `invitations/{inviteId}` — single-use / bounded workspace join codes

## 5. Risks & Mitigations

1. **On-device Gemini Nano availability in Chrome:** Requires Chrome Desktop with Prompt API / Gemini Nano model downloaded. Mitigation: Clear readiness diagnostics in UI, input preservation on error, and zero silent cloud fallback for Private AI.
2. **Offline conflicts on shared workspace:** Mitigation: Conservative sync queue with client timestamps and explicit conflict surfacing rather than silent overwrites.
3. **App Check during local dev vs production:** Mitigation: `VITE_APP_CHECK_DEBUG_TOKEN` via gitignored `.env` in dev, reCAPTCHA Enterprise site key in production.
