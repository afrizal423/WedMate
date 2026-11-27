# WedMate Implementation Tasks

## Phase 0 — Repository Inspection & Planning
- [x] Inspect workspace (`PRD.md`, `.agents/`, `skills-lock.json`)
- [x] Verify Node.js (`v24.12.0`) and Firebase CLI availability
- [x] Verify WCAG AA contrast compliance for the Ivory / Champagne / Gold / Dark Brown palette
- [x] Create `TASKS.md` and `ARCHITECTURE.md`

## Phase 1 — Foundation
- [x] Initialize Vite + React + TypeScript project with Tailwind CSS v4, Lucide icons, React Router, React Hook Form, Zod, Zustand, Dexie, Recharts, date-fns, and `firebase` (>= 12.5.0)
- [x] Configure Vitest + React Testing Library + Vite PWA plugin
- [x] Implement design tokens (`#F8F5EF`, `#FFFDF9`, `#E8DCC8`, `#B89A63`, `#493E33`, `#38332E`) and typography (Cormorant Garamond + Plus Jakarta Sans)
- [x] Configure Firebase (`firebase.ts`, `auth.service.ts`, `firestore.service.ts`, `app-check.service.ts`, `remote-config.service.ts`) and `.env.example`
- [x] Build reusable layout & common components (`AppSidebar`, `Topbar`, `PageHeader`, `EmptyState`, `LoadingState`, `ErrorState`, `ConfirmDialog`, `InferenceBadge`)
- [x] Implement `LandingPage`, `LoginPage`, `RegisterPage`, and protected routing
- [x] Verify production build (`npm run build`)

## Phase 2 — Hybrid AI Proof of Concept
- [x] Inspect installed `firebase/ai` TypeScript definitions for `InferenceMode`, `getAI`, `getGenerativeModel`, `GoogleAIBackend`, and `inferenceSource`
- [x] Implement `inference-metadata.ts`, `ai-prompts.ts`, `ai-schemas.ts`
- [x] Implement `private-ai.service.ts` (`ONLY_ON_DEVICE`, no cloud fallback, input preservation)
- [x] Implement `shared-ai.service.ts` (`ONLY_IN_CLOUD`, structured JSON + Zod validation)
- [x] Implement `hybrid-ai.service.ts` (`PREFER_ON_DEVICE`, actual inference source capture)
- [x] Build dedicated Hybrid AI PoC test page (`/ai-lab`) to verify local, cloud, and hybrid inference + Chrome readiness diagnostics

## Phase 3 — Couple Workspace & Security
- [x] Implement `OnboardingPage` (Create Wedding Workspace or Join via invitation code)
- [x] Implement Firestore workspace, member (max 2), and invitation services
- [x] Implement `firestore.rules` and `firestore.indexes.json`
- [x] Implement `SharedWorkspacePage` ("Our Wedding")

## Phase 4 — Core Features
- [x] Implement `DashboardPage` (countdown, planning progress, budget overview, upcoming tasks, recent activities, quick actions, AI suggestions, labeled demo data)
- [x] Implement `PrivateSpacePage` (IndexedDB notes, preferences, Private AI summary, explicit share-with-partner flow)
- [x] Implement `BudgetPage` (deterministic calculations, Rp formatting, Recharts breakdown, categories & expenses, Shared AI budget analysis)
- [x] Implement `VendorsPage` (manual vendor entry, comparison table, lowest price indicator, price per guest, Shared AI comparison)
- [x] Implement `TasksPage` (CRUD, filters: All / Pending / Completed / Overdue, partner assignment)
- [x] Implement `SettingsPage` (profile, workspace details, AI readiness, privacy info, EN/ID language toggle, version, logout)

## Phase 5 — Offline & Security
- [x] Implement Dexie IndexedDB schema (`private_notes`, `private_preferences`, `private_ai_messages`, `pending_shared_mutations`)
- [x] Implement `sync.service.ts` for conservative offline shared write queueing
- [x] Configure Vite PWA service worker for offline app shell
- [x] Write unit tests for budget math, vendor comparison, and AI response Zod schemas

## Phase 6 — Polish, Documentation & Deployment
- [x] Bilingual UI support (English & Indonesian)
- [x] Demo seed data (`The Wedding of Alex & Maya`, Rp120,000,000, 350 guests) with reset option
- [x] Create `README.md`, `SECURITY.md`, `LICENSE` (Apache 2.0), `firebase.json`
- [x] Verify production build (`tsc -b && vite build`) and unit tests (`vitest run`)
- [ ] Connect live `.env` Firebase credentials, run `firebase init ailogic`, and deploy to Firebase Hosting
