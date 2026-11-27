# Security & Privacy Policy

## Privacy Boundary
- **Private Space** notes, preferences, and private AI chat history are stored locally in browser IndexedDB (`wedmate_local_db`) via Dexie.js.
- Private AI uses Firebase AI Logic `InferenceMode.ONLY_ON_DEVICE` and never falls back to Cloud AI.
- Private data is never written to Cloud Firestore unless the user explicitly approves a summary via the Share Summary confirmation dialog.

## Firestore Security Rules
- Prototype security rules are defined in `firestore.rules`.
- All collections require `request.auth != null`.
- Workspace access is restricted to `request.auth.uid in workspace.memberIds`, capped at 2 active members.
- `ownerId` is immutable on updates.

## App Check & Secrets
- Never commit `.env`, Firebase private keys, or App Check debug tokens.
- Use `VITE_APP_CHECK_DEBUG_TOKEN` in gitignored `.env` for local development and `VITE_RECAPTCHA_ENTERPRISE_SITE_KEY` for production.
