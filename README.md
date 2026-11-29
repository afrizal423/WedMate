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

## Prerequisites
- **Node.js 20+** and **npm**
- **Google Chrome Desktop** (latest stable version for on-device Prompt API / Gemini Nano support, ~22 GB free disk space required by Chrome to download the local model)
- A **Firebase project**

## Step-by-Step Setup & Deployment

### 1. Clone & Install Dependencies
```bash
git clone https://github.com/<your-username>/wedmate.git
cd wedmate
npm install
```
*(On Windows PowerShell, use `npm.cmd` and `npx.cmd` if script execution policy blocks `.ps1` wrappers.)*

### 2. Log In & Select Your Firebase Project
```bash
npx -y firebase-tools@latest login
npx -y firebase-tools@latest use <YOUR_PROJECT_ID>
```
If your Firebase project does not have a Web App registered yet, create one and print its SDK config:
```bash
npx -y firebase-tools@latest apps:create WEB wedmate-web --project <YOUR_PROJECT_ID>
npx -y firebase-tools@latest apps:sdkconfig WEB --project <YOUR_PROJECT_ID>
```

### 3. Configure Environment Variables
Copy `.env.example` to `.env` and fill in the values from `apps:sdkconfig`:
```bash
cp .env.example .env
```
Required keys in `.env`:
- `VITE_FIREBASE_API_KEY`
- `VITE_FIREBASE_AUTH_DOMAIN`
- `VITE_FIREBASE_PROJECT_ID`
- `VITE_FIREBASE_STORAGE_BUCKET`
- `VITE_FIREBASE_MESSAGING_SENDER_ID`
- `VITE_FIREBASE_APP_ID`
- Optional (App Check): `VITE_RECAPTCHA_ENTERPRISE_SITE_KEY` for production, `VITE_APP_CHECK_DEBUG_TOKEN` for local development.

### 4. Enable Firebase Services & Provision AI Logic
1. In the **Firebase Console**:
   - **Authentication > Sign-in method**: Enable **Email/Password**.
   - **Firestore Database**: Create a Firestore database in your preferred region.
2. Provision **Firebase AI Logic** via CLI (required to enable the Gemini Developer API and prevent `PERMISSION_DENIED` errors):
   ```bash
   npx -y firebase-tools@latest init ailogic --project <YOUR_PROJECT_ID>
   ```
3. Deploy Firestore Security Rules and Indexes:
   ```bash
   npx -y firebase-tools@latest deploy --only firestore:rules,firestore:indexes --project <YOUR_PROJECT_ID>
   ```

### 5. Run Locally & Verify Hybrid AI
Start the development server:
```bash
npm run dev
```
1. Open the local URL in **Chrome Desktop**.
2. Register a user at `/register` and create a workspace at `/onboarding`.
3. Visit `/ai-lab` to check **Chrome On-Device Model Readiness** (`window.LanguageModel.availability()`), initialize the local model if needed, and test `ONLY_ON_DEVICE`, `ONLY_IN_CLOUD`, and `PREFER_ON_DEVICE`.
4. Visit `/private` to test local IndexedDB notes, on-device summarization, and offline access.

### 6. Run Tests & Production Build
Run unit tests (budget math, vendor comparison, Zod AI schema validation):
```bash
npm test
```
Build the production bundle (outputs to `dist/`):
```bash
npm run build
```

### 7. Deploy to Firebase Hosting
```bash
npx -y firebase-tools@latest deploy --only firestore:rules,firestore:indexes,hosting --project <YOUR_PROJECT_ID>
```
After deployment finishes, the CLI prints your live **Hosting URL** (e.g. `https://<YOUR_PROJECT_ID>.web.app`). Ensure the Hosting domain is listed under **Firebase Console > Authentication > Settings > Authorized domains**.

## Known Limitations
- On-device inference (`ONLY_ON_DEVICE`) requires a supported Chrome Desktop browser with the Prompt API / Gemini Nano model available.
- Cloud AI (`ONLY_IN_CLOUD`) requires an active internet connection and provisioned Firebase AI Logic (`init ailogic`).

## License
Apache License 2.0 (see [LICENSE](LICENSE)).
