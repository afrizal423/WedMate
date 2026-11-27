# WedMate: Wedding Planning AI

**Two Hearts. One Plan. Powered by Firebase Hybrid AI.**

WedMate is a privacy-first AI wedding planning companion built for couples. Each partner has a personal **Private Space** powered by on-device AI (`ONLY_ON_DEVICE` + local IndexedDB), alongside a collaborative **Shared Couple Workspace** powered by Cloud Firestore and Cloud AI (`ONLY_IN_CLOUD`).

## Hybrid AI Architecture

| Surface | Inference Mode | Storage | Privacy Rule |
|---|---|---|---|
| **My Private Space** | `ONLY_ON_DEVICE` | Local IndexedDB (Dexie) | Never sent to Firestore or Cloud AI; no silent cloud fallback |
| **Budget & Vendor AI** | `ONLY_IN_CLOUD` | Cloud Firestore | Uses explicitly shared workspace data only |
| **General Assistant & AI Lab** | `PREFER_ON_DEVICE` | Scope-tagged | Discloses actual `inferenceSource` (`ON_DEVICE` or `IN_CLOUD`) |

## Firebase Products Used
- **Firebase Authentication** (Email/Password)
- **Cloud Firestore** (Shared couple workspace, max 2 members, security rules)
- **Firebase AI Logic** (`firebase/ai` with `InferenceMode.ONLY_ON_DEVICE`, `ONLY_IN_CLOUD`, `PREFER_ON_DEVICE`)
- **Firebase App Check** (reCAPTCHA Enterprise + dev debug token support)
- **Firebase Remote Config** (Feature flags & default AI mode)
- **Firebase Hosting** (Production deployment)

## Setup & Installation

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env` and fill in your Firebase Web App credentials:
   ```bash
   cp .env.example .env
   ```
3. Provision Firebase AI Logic in your Firebase project:
   ```bash
   npx -y firebase-tools@latest init ailogic
   ```
4. Deploy Firestore Security Rules:
   ```bash
   npx -y firebase-tools@latest deploy --only firestore:rules
   ```
5. Run locally:
   ```bash
   npm run dev
   ```

## Testing

Run unit tests (budget math, vendor comparison, Zod AI schema validation):
```bash
npm test
```

Run production build:
```bash
npm run build
```

## Known Limitations
- On-device inference (`ONLY_ON_DEVICE`) requires a supported Chrome Desktop browser with the Prompt API / Gemini Nano model available.
- Cloud AI (`ONLY_IN_CLOUD`) requires an active internet connection and provisioned Firebase AI Logic (`init ailogic`).

## License
Apache License 2.0 (see [LICENSE](LICENSE)).
