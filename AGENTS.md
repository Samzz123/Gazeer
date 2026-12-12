# Gaze-Controlled Assistive Web Platform — Agent Build Instructions

Save this file at the repo root as `CLAUDE.md` (Claude Code) or `AGENTS.md` (other agents), and put the two PDFs in `docs/`.
You (the agent) must read this whole file before touching anything.

---

## 0. Your job and prime directives

Build the project in `docs/Gaze_Controlled_Assistive_Platform_Build_Deploy_Guide_v1.0.pdf` from an empty folder to a deploy-ready state: a React website, a Manifest V3 extension, one shared gaze library, Firebase persistence. Correctness matters more than speed.

1. **Phases in order.** Do Phase 0 → 5, then the finishing pass, then the deployment preparation. Do not start a phase until the previous phase's gate (section 3.2) passes.
2. **WebGazer isolation.** Only `packages/shared-gaze` may import, reference or mention `webgazer`. Everything else uses the shared engine's events. The check script in section 4 enforces this.
3. **Never invent an API.** Before you use any third-party function (WebGazer, Firebase, YouTube, Chrome extension APIs), confirm it exists in the installed package's types or source in `node_modules`, or in the official docs. If you cannot confirm it, say so in your report and use the simplest confirmed alternative.
4. **Stay in scope.** Build only what this file and the guide describe. Do not add features, pages or dependencies beyond the "allowed additions" in section 2.3.
5. **Never claim what you did not run.** Say "works" only after you ran the command or test and saw it pass. Anything that needs a real webcam, a real person or a real Chrome window gets the label `NOT VERIFIED – needs human`.
6. **Privacy.** Never upload or store webcam video or images. Never log gaze or camera data to the console in the production build. Camera starts only after an explicit, visible user action.
7. **Secrets.** Never commit `.env`, keys or tokens. Never invent keys. Use placeholders.
8. **Stop and ask** at the stop points in section 3.4. Do not guess past them.

---

## 1. Sources and which one wins

1. **Section 2 of this file** (conflicts and decisions) wins over everything.
2. **Build & Deploy Guide v1.0** is the source of truth for what to build.
3. **Project Report** is background only (problem statement, defence points).

**Out of scope. Do NOT build:** Electron, robotjs, nut.js (the report's "difficult tier"); Node/Express/MongoDB backend; eye-typing keyboard; embedding or scraping Netflix; Chrome Web Store publishing; custom domain; the caregiver-alert Cloud Function (optional in the guide, skip unless the human asks).

PDF text extraction loses hyphens. For example, the guide's text shows `firebasetools` and `permissiondenied`. The real names are `firebase-tools` and `permission-denied`.

---

## 2. Conflicts, traps and decisions (read twice)

### 2.1 Conflicts between the sources, and what to do

| # | Problem | Decision |
|---|---|---|
| C1 | Guide step 3.4 installs `webgazer` in `apps/web`, but the isolation rule says only `shared-gaze` may use it. | Install `webgazer` **only** in `packages/shared-gaze`. Install `firebase` only in `apps/web`. Pin exact versions (`--save-exact`) and write them in the README. |
| C2 | Phase 2 says the web calibration folder calls `recordScreenPosition`, which contradicts the isolation rule. | `recordScreenPosition` is called **only** inside `shared-gaze` (`calibrationManager.ts` via `webgazerClient.ts`). `apps/web/src/calibration` contains UI only. |
| C3 | Dwell time: the guide says default 800 ms, range 500–2000. The report says 1–2 s. | Use the guide: default **800 ms**, range **500–2000 ms**, step 100. |
| C4 | The guide's `npm install -g firebasetools` is a PDF artefact. | The package is **`firebase-tools`**. |
| C5 | The report describes two tiers (web, then Electron). The guide builds web + extension. | Build the guide's scope only. |
| C6 | The report lists Express/MongoDB as optional. The guide uses Firebase. | **Firebase.** |
| C7 | The guide's step 3.1 uses `gh`, which is not in the prerequisites. | Use `gh` only if installed and logged in. Otherwise stop and ask the human for a remote URL. |
| C8 | The guide says "Firebase Auth" but gives no sign-in method. | **Email + password.** The caregiver signs in once on the device and the session persists. |
| C9 | The guide says users and their linked caregiver can access data, but its example rule is owner-only. | Write the **owner-only** rule exactly as in the guide. Do not loosen it. A caregiver link is a future feature. |

### 2.2 Technical traps. These cause most real failures, so handle every one.

| # | Trap | What to do |
|---|---|---|
| T1 | **WebGazer trains itself on mouse clicks and mouse moves by default.** Our dwell clicks are synthetic `click` events (via `element.click()`) with `clientX/clientY` of 0, so WebGazer would train on (0,0) and ruin the model. | After `begin()`, disable WebGazer's built-in mouse listeners. Look in the installed source for `removeMouseEventListeners` (or equivalent) and confirm the name. Training happens **only** through explicit calibration calls. Write a comment saying why. |
| T2 | **Calibration needs gaze before there is any gaze.** Calibration points cannot be hit-tested by gaze, because there is no model yet. | During the **first-time** calibration, a point is accepted by a **time-based dwell**. The progress ring fills while a face is detected, with no position hit-test. Samples are recorded near the end of the ring. Starting calibration needs one real click or keypress by the caregiver (see T4). **Re-calibration** after a model exists may use normal gaze-selected buttons. No mouse click may be needed to accept a point. |
| T3 | **Do not "replay saved calibration points".** The guide says to replay stored points to pre-warm the model. Calling `recordScreenPosition(x, y)` while the user is not looking at (x, y) corrupts the model. | Never replay coordinates. See DECISION-1 for persistence. |
| T4 | **Synthetic clicks are untrusted and give no user activation.** `element.click()` from script does not count as a user gesture, so `speechSynthesis.speak()`, audible video autoplay and `window.open` can be blocked. | The first-run **Start** screen must need one **real** click or keypress (the caregiver does it). That click also starts the camera. After that, speech and video work. If something is still blocked, show a clear on-screen message. Do not fail silently. |
| T5 | **WebGazer shows its own video preview, face box and red dot by default.** | Hide them all by default (look for `showVideoPreview`, `showFaceOverlay`, `showFaceFeedbackBox`, `showPredictionPoints`, and confirm the names in the installed version). Show only a small always-visible **"Camera on"** badge with a stop control. |
| T6 | **Importing `webgazer` touches `window`/`navigator` at import time, and the bundle is heavy.** | Load it lazily with `await import('webgazer')` inside `webgazerClient.start()`. Unit tests must never import `webgazerClient.ts`. |
| T7 | **`webgazer` has no TypeScript types.** | Add `packages/shared-gaze/src/webgazer.d.ts` with a `declare module 'webgazer'` covering only the functions you actually use. |
| T8 | **WebGazer's model may fetch assets (face-landmark model files) from a remote host at runtime.** In the extension this may be blocked by the host page's CSP, and MV3 forbids remote code. | Early in Phase 1, start WebGazer on a test page and open the Network tab to see what it requests. If model files come from a CDN, bundle them locally. In the extension, expose them through `web_accessible_resources` and point WebGazer at them, if the installed version supports that. Report what you found. This is the biggest technical risk, so check it before Phase 5. |
| T9 | **YouTube's IFrame Player API has no search.** The guide lists a "search" control, and scraping is forbidden. | See DECISION-2. |
| T10 | **jsdom has no layout engine.** `getBoundingClientRect()` returns zeros. | In unit tests, stub `getBoundingClientRect` on each test element. |
| T11 | **Vite library mode does not replace `process.env.NODE_ENV`**, which breaks bundles. | In the extension's content-script build, set `define: { 'process.env.NODE_ENV': '"production"' }`. |
| T12 | **MV3 content scripts are classic scripts, not ES modules.** | Build `content.ts` as a single self-contained **IIFE** (section 9.3). No inline `<script>` in popup/options HTML (MV3 CSP). |
| T13 | **Cross-origin iframes cannot be clicked from a content script.** | Accept this. The demo sites (YouTube watch pages, Wikipedia) do not need it. Do not try to work around it. |
| T14 | **Gaze coordinates are viewport coordinates.** | Use `document.elementFromPoint(x, y)` with these coordinates directly. The overlay must be `pointer-events: none` so it never blocks hit-testing. |
| T15 | **Dev machines do not have a webcam under agent control.** | Provide a `mouse` gaze source (`GazePoint.source === 'mouse'`) selectable with `?input=mouse` in the web app. It lets you and the human test the dwell logic without a camera. It is also the guide's required keyboard/mouse fallback. |
| T16 | **The saved-calibration validity depends on window size.** | Store `viewport` in the profile. If the current viewport differs from the stored one by more than 10% in width or height, flag the profile as stale and prompt a recalibration. |

### 2.3 Allowed additions (nothing else)

`react-router-dom`; `vitest` and `jsdom`; `eslint` (comes with the Vite template); `scripts/check-no-direct-webgazer.mjs`; `apps/extension/scripts/verify-dist.mjs`; in `shared-gaze`: `index.ts`, `gazeEngine.ts` (facade), `emitter.ts`, `settings.ts`, `mouseGazeSource.ts`, `webgazer.d.ts`; `docs/TESTING.md`, `docs/DEMO_SCRIPT.md`, `README.md`.

### 2.4 Decisions with a default. Use the default now; the human can change it later.

- **DECISION-1 — model persistence (privacy vs convenience).** WebGazer can save its learned eye-feature data in the browser (`saveDataAcrossSessions`). That data is derived from eye images and stays local, but the guide's rule says never store webcam images. **Default: OFF** (`saveDataAcrossSessions(false)`). Calibrate once per session, which is nine dwell points. Save only the profile metadata (viewport, accuracy score, date). Add a `persistModel` flag, default `false`, in one config constant. Verify in the installed source what `saveDataAcrossSessions` stores, and report it.
- **DECISION-2 — YouTube search.** Use the YouTube Data API v3 `search.list` (official, key in `VITE_YOUTUBE_API_KEY`). If the key is missing, hide the search control and show a curated list of video IDs as large tiles. Never scrape.
- **DECISION-3 — extension help button.** The extension has no Firebase. Its Help button sounds a local alarm tone, shows a large "Help requested" panel, and opens the web app's `/help` page in a new tab (`VITE_WEB_APP_URL`, build-time). The web app records the alert.
- **DECISION-4 — emergency safety.** After the Help button fires, show "Help request sent" with a big **Cancel alert** dwell target that sets the alert's status to `cancelled`. Never add a confirmation step before sending.
- **DECISION-5 — no-Firebase mode.** If `VITE_FIREBASE_API_KEY` is empty, the app must still run: settings go to `localStorage`, alerts are logged locally with a visible notice "Firebase not configured", and nothing crashes. This lets you test without real keys.

---

## 3. Working rules

### 3.1 Pre-flight (run first, report results)
```
node -v
npm -v
git --version
zip -v
```
Node must be **≥ 20.19**. If it is lower, stop and tell the human. If `zip` is missing, tell the human. Check that `gh` exists (`gh --version`), but do not rely on it.

### 3.2 Gate: all five commands must pass before a phase counts as done
```
npm run typecheck
npm run lint
npm run test
npm run build
npm run check:webgazer
```
Early in the project some scripts will not exist yet. Create them in Phase 0 so they always exist. If a command fails, fix it and re-run. Never skip a failing gate, and never edit a test only to make it pass.

### 3.3 Git
One commit per phase. Messages: `chore: scaffold monorepo (web, extension, shared-gaze)`, `feat(shared-gaze): ...`, and so on. Never force-push. Do not commit `.env`, `dist/`, `node_modules/`, `.firebase/`, or the extension zip.

### 3.4 Stop and ask the human (do not guess)
- Node too old, or any needed tool is missing.
- No git remote and `gh` is unavailable.
- You need Firebase project values, `firebase login`, or any deploy.
- WebGazer cannot be installed or built, or section 2.2 trap T8 shows a blocking problem.
- The guide and this file are silent or contradict each other on something not listed in section 2.
- You are about to add a dependency outside section 2.3.

### 3.5 Human-only work (never pretend to do these)
Creating the Firebase project and enabling Email/Password auth; `firebase login`; every `firebase deploy`; granting camera permission; calibration accuracy tests; the dwell interaction checklist; UAT with another person; loading the unpacked extension in Chrome; the cross-user Firestore rules test; demo rehearsal.

### 3.6 Report after every phase
Use this format:
1. Built: files and behaviour, briefly.
2. Commands run, with pass/fail for each gate.
3. Deviations from the guide, with the reason.
4. `NOT VERIFIED – needs human` items.
5. Open questions.

---

## 4. Phase 0 — Scaffold (guide section 3)

Run in this order:
```
mkdir -p apps packages scripts docs
```
Root `package.json`:
```json
{
  "name": "gaze-assistive-platform",
  "private": true,
  "workspaces": ["apps/*", "packages/*"],
  "scripts": {
    "dev": "npm run dev -w apps/web",
    "build": "npm run build -w apps/web && npm run build -w apps/extension",
    "test": "npm run test -w @gaze/shared-gaze",
    "typecheck": "npm run typecheck --workspaces --if-present",
    "lint": "npm run lint --workspaces --if-present",
    "check:webgazer": "node scripts/check-no-direct-webgazer.mjs"
  }
}
```
Web app (from the repo root):
```
cd apps
npm create vite@latest web -- --template react-ts
cd ..
```
Add `"typecheck": "tsc -b --noEmit"` to `apps/web/package.json` scripts if it is missing (match what the template's tsconfig supports; the goal is a command that type-checks without emitting files).

Shared package: create `packages/shared-gaze/package.json`:
```json
{
  "name": "@gaze/shared-gaze",
  "version": "1.0.0",
  "private": true,
  "type": "module",
  "main": "src/index.ts",
  "types": "src/index.ts",
  "scripts": {
    "test": "vitest run",
    "typecheck": "tsc --noEmit"
  }
}
```
Add `packages/shared-gaze/tsconfig.json` with `strict: true`, `target: ES2020`, `module: ESNext`, `moduleResolution: Bundler`, `lib: ["ES2020","DOM","DOM.Iterable"]`, `noEmit: true`, `skipLibCheck: true`, `include: ["src"]`.
Add `packages/shared-gaze/vitest.config.ts`:
```ts
import { defineConfig } from 'vitest/config';
export default defineConfig({ test: { environment: 'jsdom', include: ['src/**/*.test.ts'] } });
```
Extension: `apps/extension/package.json` named `@gaze/extension`, private, `"type": "module"`, with scripts `build`, `typecheck` (filled in Phase 5). Then:

Add `"@gaze/shared-gaze": "*"` to `dependencies` of `apps/web/package.json` and `apps/extension/package.json` **by editing the files**, then install from the repo root:
```
npm install
npm install --save-exact webgazer -w @gaze/shared-gaze
npm install -D vitest jsdom typescript -w @gaze/shared-gaze
npm install firebase react-router-dom -w apps/web
npm install -D vite typescript -w @gaze/extension
```
Root `.gitignore`: `node_modules`, `dist`, `.env`, `.env.local`, `.firebase`, `*.log`, `apps/extension/*.zip`.
`apps/web/.env.example` (committed, placeholders only):
```
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
VITE_YOUTUBE_API_KEY=
```
Create `scripts/check-no-direct-webgazer.mjs` exactly:
```js
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const ROOT = process.cwd();
const SKIP = new Set(['node_modules', 'dist', '.git', '.firebase', 'coverage']);
const ALLOWED_PREFIX = join('packages', 'shared-gaze') + sep;
const EXT = /\.(ts|tsx|js|jsx|mjs|html)$/;
const bad = [];

function walk(dir) {
  for (const name of readdirSync(dir)) {
    if (SKIP.has(name)) continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) { walk(p); continue; }
    if (!EXT.test(name)) continue;
    const rel = relative(ROOT, p);
    if (rel.startsWith(ALLOWED_PREFIX) || rel.startsWith('scripts' + sep)) continue;
    if (/webgazer/i.test(readFileSync(p, 'utf8'))) bad.push(rel);
  }
}
walk(ROOT);
if (bad.length) {
  console.error('WebGazer referenced outside packages/shared-gaze:\n' + bad.join('\n'));
  process.exit(1);
}
console.log('OK: no WebGazer references outside packages/shared-gaze');
```
Because the check is case-insensitive, never write the word "webgazer" in web or extension code, comments or UI text. Say "gaze engine" instead.

Create a minimal `packages/shared-gaze/src/index.ts` (`export {}`) and one trivial passing test so `npm run test` is green.

**Gate for Phase 0:** the five gate commands pass; `npm run dev` starts the default Vite page (check that the dev server prints a local URL, then stop it); the first commit is made with the message `chore: scaffold monorepo (web, extension, shared-gaze)`. Push only if a remote is configured (section 3.4).

---

## 5. Phase 1 — Shared gaze engine (`packages/shared-gaze/src`)

### 5.1 Types (`types.ts`). Use these exact names; add fields only if truly needed and list them in your report
```ts
export type GazeSourceKind = 'webgazer' | 'mouse' | 'mock';
export interface GazePoint { x: number; y: number; timestamp: number; source: GazeSourceKind }
export interface ProcessedGazePoint { x: number; y: number; timestamp: number; smoothed: boolean; inViewport: boolean }
export interface DwellTarget { id: string; element: HTMLElement; startedAt: number | null; progress: number; fired: boolean }
export interface CalibrationPoint { x: number; y: number; samples: number }
export interface CalibrationProfile {
  userId: string; deviceId: string;
  viewport: { width: number; height: number };
  points: CalibrationPoint[]; accuracyScore: number; createdAt: number;
}
export interface DwellSettings {
  dwellTimeMs: number; smoothingEnabled: boolean; highContrast: boolean;
  largeTargets: boolean; autoPauseLookAway: boolean;
}
```
`accuracyScore` is the **average error in pixels** (lower is better).

`settings.ts`: `DEFAULT_DWELL_SETTINGS = { dwellTimeMs: 800, smoothingEnabled: true, highContrast: false, largeTargets: false, autoPauseLookAway: false }`, and `normalizeSettings(partial)`, which fills defaults, clamps `dwellTimeMs` to 500–2000, and rounds it to a multiple of 100. This is the **one** settings shape used by the website and the extension.

### 5.2 Modules and exact behaviour

| File | Behaviour |
|---|---|
| `emitter.ts` | A tiny typed event emitter (`on`, `off`, `emit`). No dependencies. |
| `webgazerClient.ts` | Implements a `GazeSource` interface: `start()`, `stop()`, `pause()`, `resume()`, `onPoint(cb)`. Lazy-loads WebGazer (T6). Requests camera only inside `start()`. Applies T1 and T5. Emits `GazePoint` with `source: 'webgazer'`. A null prediction emits nothing. Handles permission-denied and no-camera errors by emitting an `error` event with a plain-language message. `start()` is idempotent, and `stop()` releases the camera tracks. |
| `mouseGazeSource.ts` | Same interface. Turns `mousemove` into `GazePoint` with `source: 'mouse'`. For testing and the required fallback. |
| `gazeProcessor.ts` | Input: `GazePoint | null`. (1) Drop nulls. (2) Compute `inViewport` from the **raw** point, then clamp to the viewport. (3) If `smoothingEnabled`, apply smoothing (exponential moving average, alpha about 0.3) and set `smoothed: true`. (4) Throttle output to a configurable rate (default 30 Hz). (5) Look-away watch: if there is no valid point, or `inViewport` is false, for **5000 ms**, emit `lookaway`. Emit `lookback` when valid gaze returns. Use a 250 ms internal check so it works when no points arrive. The settings `smoothingEnabled` and `autoPauseLookAway` apply live. |
| `regionMapper.ts` | `resolve(x, y)`: returns the topmost **registered dwell target** whose bounding box contains the point; otherwise `null`. Extension mode adds `resolveDom(x, y)`: `document.elementFromPoint`, then climb to the nearest interactive element (`a[href], button, input, select, textarea, summary, [role=button], [role=link], [role=menuitem], [tabindex]:not([tabindex="-1"]), [onclick]`). A point over nothing returns `null` and never throws. |
| `dwellEngine.ts` | For each processed point, find the target (regionMapper). Dwell time is measured from **point timestamps**, not from `setTimeout`, so tests can drive it. Same target as before: progress = elapsed / `dwellTimeMs`. Fire **exactly once** when progress reaches 1 and set `fired = true`. A fired target does not fire again until gaze leaves it and re-enters. Leaving a target resets `startedAt`, `progress` and `fired`. Entering a different target starts a new timer. `dwellTimeMs` is read on **every** update, so a Settings change applies immediately with no reload. Emits `dwell-progress {id, progress}` and `dwell-fire {id}`. |
| `calibrationManager.ts` | See Phase 2. |
| `cursorOverlay.ts` | A fixed-position overlay: gaze dot plus a dwell-progress ring (SVG) around the dot or on the active target. Options: `zIndex` (default 2147483647), `useShadowDom`. Always `pointer-events: none`. Style declarations use `!important`. Used by both the website and the extension. |
| `gazeEngine.ts` | A facade: `createGazeEngine({ source, settings })` → `{ start, stop, pause, resume, registerTarget(el, id), unregisterTarget(id), updateSettings(partial), on(event, cb), off, calibration }`. It wires source → processor → dwellEngine → overlay. Feature modules use **only** this object. |
| `index.ts` | Exports the engine, types, settings helpers and the sources. It must not import `webgazer` at module top level. |

Hard interaction rules (from the guide): every gaze-clickable control is registered as a dwell target. Once a dwell fires, that target does not fire again until gaze leaves and returns.

### 5.3 Unit tests (Vitest, in `shared-gaze`; never import `webgazerClient.ts`)
Cover at least the guide's cases:
- `gazeProcessor`: null dropped; out-of-viewport point clamped and `inViewport: false`; rapid input throttled; smoothing off passes through; look-away fires after 5000 ms and `lookback` fires on return.
- `dwellEngine`: dwell below the threshold does not fire; dwell at or above the threshold fires **exactly once**; staying on the target after firing does not fire again; leave and re-enter resets the timer and allows a new fire; changing `dwellTimeMs` mid-dwell takes effect on the next update.
- `calibrationManager`: average error computed correctly from known samples; a profile above the Poor threshold is flagged; stale-viewport detection (T16).
- `regionMapper`: a point inside a stubbed bounding box maps to that element (T10); a point over nothing returns `null`; two targets at 24 px spacing never cross-map.
- `settings`: clamping and rounding of `dwellTimeMs`; defaults filled.

**Gate for Phase 1:** the five gates pass, **and** a plain test page (`apps/web`, a temporary `/gaze-test` route you remove later, or a dev-only page) shows the cursor dot following `?input=mouse` and one button firing exactly once per dwell. Mark the real-webcam behaviour `NOT VERIFIED – needs human`. Also report what you found for T8.

---

## 6. Phase 2 — Calibration

Logic in `shared-gaze/calibrationManager.ts`. UI in `apps/web/src/calibration` (UI only, see C2).

- **Pattern:** 9 points: 4 corners, 4 edge midpoints, 1 centre. Put the outer points at 8% / 92% of the viewport (and 50% for the midpoints), not exactly on the edge.
- **Acceptance of each point:** time-based dwell (T2). The ring fills over **2000 ms** while a face is detected (a non-null prediction in the last 500 ms). If the face is lost, pause the ring and show "I can't see your face. Please move into the light."
- **Samples:** record **5** samples per point during the last ~1200 ms of the ring, by calling `recordScreenPosition(pointX, pointY, 'click')` through `webgazerClient` (confirm the signature in the installed version).
- **Validation:** after the 9 points, show **5** known validation points (centre plus 4 inner points at 25% / 75%). For each, collect predictions for 1500 ms, ignore the first 500 ms, and compute the mean Euclidean distance between predictions and the target in px. `accuracyScore` is the mean over all validation points.
- **Result thresholds** (guide):

| Average error | Label | Action |
|---|---|---|
| Under 100 px | Good | Continue into the app |
| 100–200 px | Usable | Continue, and suggest better lighting or a recalibration |
| Over 200 px | Poor | Ask the user or caregiver to recalibrate before continuing |

- **Persistence:** build a `CalibrationProfile` (`userId` = Firebase uid or `'local'`, `deviceId` = a random UUID kept in `localStorage`, `viewport`, `points`, `accuracyScore`, `createdAt`). Save to Firestore `users/{uid}/calibrationProfiles/{id}` when signed in, and always keep a local copy. Do **not** store gaze data or images. Apply DECISION-1 and T16.
- **Redo:** a "Recalibrate" control must be reachable from Settings and from a status bar that is visible on every page.
- **UI:** a full-screen page `/calibrate`. A caregiver "Begin" button needs a real click (T2, T4). Then everything advances by dwell. Show the accuracy number and label at the end.

**Gate:** the five gates pass; unit tests cover the average-error math and threshold labelling; the mouse-input flow runs through all 9 + 5 points. Real accuracy is `NOT VERIFIED – needs human`.

---

## 7. Phase 3 — Website modules (`apps/web/src`)

Use `react-router-dom` with routes `/`, `/calibrate`, `/communicate`, `/entertainment`, `/navigation`, `/game`, `/settings`, `/help`, `/login`. Add `src/gaze/GazeProvider.tsx` (creates the engine once, exposes it by context) and a hook `useDwellTarget(ref, { id, onSelect })`, which registers and unregisters on mount and unmount. Use a shared `AppShell` for the layout, the status bar and the persistent Help button.

**Start flow:** first load shows a Start screen that explains the camera and has a normal button (needs a real click, T4). The click starts the camera. If there is no valid calibration, route to `/calibrate`. If the camera is blocked or missing, show a plain message and offer `?input=mouse` mode.

### 7.1 Global UI rules (apply to every screen)
- Target size: minimum **150×150 px**; primary actions about **200×200 px**. With `largeTargets` on, scale ×1.25.
- Spacing: at least **24 px** between any two dwell targets.
- Visible progress ring or highlight on every dwell target before it fires; show an audio confirmation where useful.
- WCAG AA contrast, plus a high-contrast mode driven by `highContrast` (CSS variables).
- No countdowns, no forced auto-advance, no time pressure.
- Persistent **Help button**, always in the **same corner (bottom-right)**, with the same size on every page, never overlapping other targets (reserve space for it in the layout).
- Respect the single settings object everywhere (section 5.1). Never keep a second copy per module.

### 7.2 Modules

| Folder | Build |
|---|---|
| `home` | Large tiles, min 200×200: Communicate, Entertainment, Navigation Demo, Game, Settings, Help. A calibration status panel (label, px error, date, Recalibrate tile). An "Install the extension" card with the four Load-unpacked steps from guide section 7.5. |
| `communication` | Sentence strip; category tabs; symbol grid; **Speak**, **Clear** and **Delete last** buttons. Selecting a tile appends its phrase to the strip; **Speak** reads the strip with `speechSynthesis` (handle async voice loading with `voiceschanged`). Seed data must let a user build "I am thirsty": include tiles "I", "am", "thirsty", and also hungry, tired, pain, yes, no, help, water, toilet, thank you, grouped into categories such as Basics, Needs, Feelings. Use emoji or plain text as symbols. Do not download image assets. Read custom symbols from Firestore `boardSymbols` and merge them with the defaults; add a small caregiver-only form (mouse/keyboard) under Settings to add a symbol. |
| `entertainment` | YouTube via the official IFrame Player API, loaded from `https://www.youtube.com/iframe_api`. Large custom controls: play, pause, next, previous, volume − / +, search (DECISION-2). Hide the native controls (`controls: 0`). Keep your own queue for next/previous; load with `loadVideoById`. Respect `autoPauseLookAway`: on `lookaway`, pause (no auto-resume). Write `recentlyWatched` about every 10 s while playing. A **Netflix** launcher tile only: it opens `https://www.netflix.com` in a new tab with `rel="noopener noreferrer"` and explains that the extension is needed for gaze control there. Never embed or scrape Netflix. Popup blockers may stop a synthetic click from opening a tab: mark this `NOT VERIFIED – needs human` and show a hint "If nothing opens, allow pop-ups for this site." |
| `navigation` | Sample menus (an open/close menu with options), toggle buttons, and a scrollable article with large Scroll up / Scroll down dwell buttons, proving the engine works on ordinary UI. |
| `game` | A practice game: one large highlighted target appears at a time at a random position (kept 24 px away from other UI); dwelling on it scores a point and moves it. No timer, no lives, no fail state, and a large "Back" target. |
| `settings` | Dwell time with big − / + buttons (step 100 ms, showing the value), toggles for smoothing, high contrast, large targets, auto-pause on look-away, a Recalibrate button, and a caregiver form for board symbols. Everything reachable by gaze. A change applies immediately (live, no reload) and is saved. |
| `help` | The emergency button (min 200×200), a short how-to, and the post-alert screen with **Cancel alert** (DECISION-4). |

### 7.3 Settings storage
Signed in: `users/{uid}/settings/main`. Signed out or no Firebase: `localStorage`. Load, run `normalizeSettings`, and push into the engine with `updateSettings`.

**Gate for Phase 3:** the five gates pass; every route renders; with `?input=mouse`, each module's main action can be performed by dwell alone (smoke-test by hand through the dev server or with a headless browser if available). Calibration with a real webcam, the YouTube sound, speech and the Netflix tab are `NOT VERIFIED – needs human`.

---

## 8. Phase 4 — Firebase backend

Create `apps/web/src/firebase/client.ts`, reading only `import.meta.env.VITE_FIREBASE_*`. Apply DECISION-5 when the key is missing.

Data model (exactly the guide's paths):

| Path | Fields (suggested) |
|---|---|
| `users/{uid}` | `displayName`, `caregiverRelationship`, `createdAt` |
| `users/{uid}/settings/main` | the five `DwellSettings` fields |
| `users/{uid}/boardSymbols/{id}` | `category`, `label`, `phrase`, `icon`, `order` |
| `users/{uid}/calibrationProfiles/{id}` | the `CalibrationProfile` fields |
| `users/{uid}/usageLogs/{id}` | `startedAt`, `durationSec`, `phrasesSelected`, `videosPlayed`, `featuresUsed` |
| `users/{uid}/alerts/{id}` | `status` (`open` or `cancelled`), `message`, `createdAt` (server timestamp), `caregiverDelivery` (`pending`) |
| `users/{uid}/recentlyWatched/{videoId}` | `title`, `thumbnail`, `resumeSeconds`, `updatedAt` |

Rules:
- Persist only configuration, event logs and optional analytics. **Nothing else, and no images or video.**
- Write usage logs in batches: one doc per session, updated at most every 30 s and when the page is hidden. Do not write on every dwell.
- Auth: Email + password, with `/login` (sign in and create account, keyboard/mouse is fine for the caregiver). Persist the session.
- Create these files by hand (do not run `firebase init`, which is interactive):

`firestore.rules`, exactly as in the guide:
```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId}/{document=**} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```
`firebase.json`:
```json
{
  "firestore": { "rules": "firestore.rules", "indexes": "firestore.indexes.json" },
  "hosting": {
    "public": "apps/web/dist",
    "ignore": ["firebase.json", "**/.*", "**/node_modules/**"],
    "rewrites": [{ "source": "**", "destination": "/index.html" }]
  }
}
```
`firestore.indexes.json`: `{ "indexes": [], "fieldOverrides": [] }`. `.firebaserc`: `{ "projects": { "default": "YOUR_PROJECT_ID" } }` (the human replaces the id).

**Gate for Phase 4:** the five gates pass; the app runs in no-Firebase mode without errors; the emergency flow writes a local record and shows the notice. Anything touching a real Firebase project is `NOT VERIFIED – needs human`.

---

## 9. Phase 5 — Browser extension (`apps/extension`)

### 9.1 Files (as the guide)
`manifest.json`, `popup.html`/`popup.ts`, `options.html`/`options.ts`, `content.ts`, `storage.ts`, `cursorOverlay.ts` (a thin wrapper over the shared overlay with the high z-index and `!important` styles).

### 9.2 `manifest.json`: exactly this shape
```json
{
  "manifest_version": 3,
  "name": "Gaze Anywhere",
  "version": "1.0.0",
  "description": "Control real websites with your eyes. Off by default; enabled per site.",
  "action": { "default_popup": "popup.html" },
  "options_ui": { "page": "options.html", "open_in_tab": true },
  "permissions": ["storage", "activeTab"],
  "host_permissions": ["https://www.youtube.com/*", "https://*.wikipedia.org/*"],
  "content_scripts": [
    {
      "matches": ["https://www.youtube.com/*", "https://*.wikipedia.org/*"],
      "js": ["content.js"],
      "run_at": "document_idle"
    }
  ]
}
```
No `<all_urls>`, no `tabs`, no background worker. Put the file in `apps/extension/public/manifest.json` so the build copies it to `dist/`. To support another site later, add its exact origin to **both** `host_permissions` and `content_scripts.matches` and to the in-app allowlist (guide section 10).

### 9.3 Build (two Vite builds, one `npm run build`)
- `vite.config.ts`: multi-page build with inputs `popup.html` and `options.html`, `base: './'`, output `dist/`, `emptyOutDir: true`.
- `vite.content.config.ts`: library mode, entry `src/content.ts`, `formats: ['iife']`, `name: 'GazeContent'`, `fileName: () => 'content.js'`, output `dist/`, `emptyOutDir: false`, and `define: { 'process.env.NODE_ENV': '"production"' }` (T11). The bundle must be a single file with no dynamic chunk loading. If the lazy `import('webgazer')` creates a separate chunk, set `build.rollupOptions.output.inlineDynamicImports: true`.
- Script: `"build": "vite build && vite build -c vite.content.config.ts"`.
- Create `apps/extension/scripts/verify-dist.mjs`. It must: read `dist/manifest.json`; assert `manifest_version === 3`; assert every file named in `action.default_popup`, `options_ui.page` and `content_scripts[].js` exists in `dist/`; assert no `<all_urls>` and no `*://*/*` anywhere; assert `permissions` equals `["storage","activeTab"]`; exit 1 with a clear message on any failure. Run it as the last step of `build`.

### 9.4 Behaviour
- `storage.ts` wraps `chrome.storage.local`. Keys: `gaze.settings` (the shared `DwellSettings`, run through `normalizeSettings`), `gaze.allowlist` (an array of origins such as `"https://www.youtube.com"`, **default `[]`**, so the extension is off everywhere by default), `gaze.calibrationSummary` (accuracy, date).
- **Popup:** a large on/off toggle for "Gaze Anywhere on this site" (read the active tab's origin with `chrome.tabs.query`; adding or removing that origin from the allowlist is the toggle), a calibration status line, a "Calibrate on this site" button, and an "Open settings" link (`chrome.runtime.openOptionsPage()`).
- **Options:** dwell-time controls, allowlist management (list and remove), and the calibration flow (C12 below). It uses the **same** shared calibration module as the website.
- **Content script runtime flow (guide section 4, Phase 5):**
  1. At load, read the allowlist. If `location.origin` is not in it, **return immediately**: no overlay, no listeners, no camera call, nothing in the DOM.
  2. Otherwise create the gaze engine with the WebGazer source.
  3. Start the camera (the browser asks for permission for that site's origin).
  4. Calibrate on this page with the shared calibration overlay (a mouse-less trigger is not possible for the first run, so the popup button or toggle click is the real user gesture, T2/T4). Do not replay saved points (T3).
  5. Show the shared cursor overlay and dwell ring (high z-index, `!important`, `pointer-events: none`).
  6. A completed dwell finds the real element with `regionMapper.resolveDom` and calls `element.click()`.
  7. Listen to `chrome.storage.onChanged`: if the origin is removed from the allowlist, stop the engine, release the camera and remove the overlay immediately.
- **Help button in the overlay:** same corner and size as the website (DECISION-3). It is registered by rectangle (not via `elementFromPoint`), so it is dwell-selectable even though the overlay ignores pointer events.
- **C12 — calibration and the options page.** WebGazer's learned model lives in the page where it runs, so a calibration done in the options page cannot be reused on YouTube. Therefore: the options page runs the calibration flow to test the camera and record the accuracy, and its label says "Test calibration. Each site also calibrates itself when you turn it on." The content script runs its own calibration.

**Gate for Phase 5:** the five gates pass; `apps/extension/dist` passes `verify-dist.mjs`; the content script is a single IIFE file. Mark as `NOT VERIFIED – needs human`: loading unpacked in Chrome, working on YouTube and Wikipedia, doing nothing on other sites, and the camera prompt behaviour.

---

## 10. Finishing pass (guide section 5)

Do all of these and report each one:
- Run `npm run check:webgazer`. It must print OK.
- One settings object used everywhere. Search the code for duplicated dwell/contrast state and remove it.
- Help button in the same position on every page and inside the extension overlay.
- Remove debug `console.*` calls and dead code. Add React error boundaries around the gaze engine's provider so a gaze failure shows a recovery screen with a "Use mouse mode" button instead of a blank app.
- Camera is never started silently. The extension is off by default and per-site. No Netflix embedding or scraping. YouTube is used only through the IFrame API (and Data API for search), with nothing downloaded or cached.
- Write `README.md`: what it is, setup, `npm run dev`, folder structure, scripts, environment variables, pinned WebGazer version, how to load the extension, and the privacy statement (no video stored, everything processed locally).
- Write `docs/TESTING.md` containing, as empty fill-in tables: the calibration accuracy log (date, lighting, error px, pass/fail against "Usable" ≤200 px), the dwell checklist (guide 6.3), the extension tests (guide 6.4), the 7-task UAT sheet (guide 6.5) with the extra columns for session length, failed dwell attempts per task and fatigue comments, and the bug template (ID, description, module, severity, status).
- Write `docs/DEMO_SCRIPT.md`: a 2–3 minute walkthrough (calibrate, build and speak "I am thirsty", play and pause a video, show the game, change dwell time, press Help and cancel, enable the extension on YouTube and click a real thumbnail).

---

## 11. Deployment preparation (guide section 7)

You prepare; the human runs. Make sure these pass: `npm run build` (web and extension), the contents of `firebase.json`, `firestore.rules`, `.firebaserc` placeholder, `.env.example`. Then give the human this exact list **one step at a time**, with the expected result for each:

1. `npm install -g firebase-tools` then `firebase --version`.
2. Create the Firebase project in the console. Enable Authentication (Email/Password) and Firestore. Put the project id in `.firebaserc`.
3. Create `apps/web/.env` from `.env.example` with the real values. (The file is git-ignored.)
4. `firebase login`
5. `firebase deploy --only firestore:rules`
6. `cd apps/web && npm run build && cd ../..`
7. `firebase deploy --only hosting`. The printed URL must be HTTPS.
8. `cd apps/extension && npm run build && cd dist && zip -r ../extension-v1.0.zip .`
9. Chrome → `chrome://extensions` → Developer mode → Load unpacked → select `apps/extension/dist`.

Optional steps (Cloud Function, Chrome Web Store, custom domain): only if the human asks.

---

## 12. Final checklist: fill in with evidence (command output or `NOT VERIFIED – needs human`)

Developer checklist (guide section 9):
- [ ] Shared gaze engine built and unit tested in isolation
- [ ] No module outside `packages/shared-gaze` imports WebGazer (`check:webgazer` OK)
- [ ] 9-point calibration with accuracy scoring
- [ ] Communication board, entertainment hub, navigation demo, game, settings, help all built
- [ ] Firebase Auth + Firestore collections match Phase 4
- [ ] Firestore rules restrict each user to their own data
- [ ] Extension: manifest, popup, options, content script, storage, overlay all built
- [ ] Accessibility rules applied on every screen
- [ ] Privacy rules verified (no video storage, HTTPS, no Netflix scraping)
- [ ] Website deployed on Firebase Hosting (HTTPS URL live), human step
- [ ] Extension zipped and loads unpacked without errors, human step

Launch checks for the human (guide section 8): live URL over HTTPS; camera prompt works; calibration reaches "Usable" or better on the demo machine; every module reachable by gaze only; extension works on YouTube and Wikipedia; a second test account cannot read another user's data; mouse/keyboard fallback works; README and demo script ready.

---

## 13. Quick fixes (guide section 10)

| Symptom | Likely cause | Fix |
|---|---|---|
| Camera prompt never appears | Not HTTPS or localhost | Use localhost in dev and the Firebase URL in production. |
| Gaze engine script fails to load | Wrong import or a blocked CDN | Use the npm package, and check the console for the exact error (and trap T8). |
| Firestore `permission-denied` | Rules too strict or not signed in | Check `request.auth.uid` equals the document's `userId`, and that you are signed in. |
| Content script does not run on a site | Origin missing from the manifest or the allowlist | Add the exact origin to `host_permissions`, `content_scripts.matches` and the allowlist. |
| Cursor hidden behind page content | Low z-index or page CSS | Max z-index and `!important` styles (the shared overlay already does this). |
| Dwell fires several times on one look | The reset logic fires on re-entry only | Re-check the `dwellEngine` rule: reset **only** when gaze leaves. |
| Accuracy suddenly bad after clicking around | WebGazer is training on mouse events | Trap T1: confirm the built-in mouse listeners are removed. |
