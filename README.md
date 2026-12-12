# GazeAssist

GazeAssist is an assistive web interface exploring gaze-controlled communication, navigation, media, and interaction. The project is organized as an npm-workspaces monorepo with a React web app, a shared gaze package, and a Manifest V3 browser-extension scaffold.

> **Implementation status:** Webcam startup, face preview, gaze processing, mouse-input mode, and a calibration flow are implemented in the web app. Several screens are still demo UI. Firebase persistence/authentication and functional gaze control in the browser extension are **not implemented yet**. See [Current limitations](#current-limitations) before using the demo.

## Run the web app

Requirements:

- Node.js 20.19 or newer
- npm

From the repository root:

```powershell
npm install
npm run dev
```

Open the localhost URL printed by Vite. You can go directly to the dashboard at `http://localhost:5173/app/dashboard`.

### Try the webcam flow

1. Use `localhost` (or an HTTPS origin); browsers restrict camera access on ordinary HTTP pages.
2. Open `http://localhost:5173/app/calibration`.
3. Press **Enable Camera & Calibrate** and grant camera permission.
4. Keep your face visible and follow the calibration dot. Camera access is not requested until you press a visible camera/calibration control.

The header face-preview box uses the same camera stream as gaze tracking. It can be hidden without stopping tracking. Camera frames are processed in the browser and are not saved by this app.

For mouse input instead of a webcam, open a route with `?input=mouse`, for example:

```text
http://localhost:5173/app/dashboard?input=mouse
```

Mouse mode is useful for trying the gaze cursor and dwell interactions without granting camera access. It does not run webcam calibration.

## What is implemented

### Web app

The React/Vite app includes routes for:

- Landing, login, signup, and caregiver setup
- Dashboard
- Calibration
- Communication board
- Media demo
- Bubble game
- Help and alerts demo
- Settings

The communication board includes category cards, a sentence strip, clear/delete controls, and browser speech synthesis. Communication cards are registered with the shared dwell-target hook. Other legacy UI controls are not all registered for gaze interaction yet.

The media and help pages currently use demo/mock behavior. The media player does not embed YouTube or call the YouTube Data API; its video state is local UI state. The Help page does not send an alert to a real caregiver.

### Webcam gaze and face preview

- The camera source is in `packages/shared-gaze` and is loaded lazily when tracking starts.
- WebGazer is pinned to **3.5.3** in the shared package. Its preview/overlay UI and cross-session model persistence are disabled, and its built-in mouse-training listeners are removed after startup.
- Face-mesh runtime assets are served locally from `apps/web/public/mediapipe/face_mesh`.
- The face preview displays the active stream; it does not request a second camera stream.
- Permission-denied, missing-camera, and camera-in-use errors are presented in the UI.
- The cursor and dwell feedback are rendered as an overlay. Mouse input is available with `?input=mouse`.

### Calibration and accuracy scoring

The calibration page presents nine training points followed by five validation points. Training advances using face-detection-aware timing; it does not require the user to gaze-hit an untrained point. Five training samples are recorded at spaced intervals near the end of each point.

The score is mean Euclidean gaze error in **pixels** across the five validation points:

| Mean error | Label |
|---|---|
| Under 100 px | Good |
| 100–200 px | Usable |
| Over 200 px | Poor |

At least 10 valid gaze predictions are required at every validation point. If any point has too few samples, the app withholds the score rather than reporting an unreliable result. The target overlay is positioned against viewport coordinates, matching the coordinates used for training and validation.

Only calibration metadata is saved locally: viewport dimensions, calibration points/sample counts, error score, timestamp, and a local device ID. If the saved viewport differs by more than 10% in width or height, the app prompts for recalibration. The learned gaze model is not persisted across sessions.

Actual calibration accuracy depends on the camera, lighting, screen setup, and the person using it; it has not been validated with a real user in this development environment.

### Shared gaze package

`packages/shared-gaze` contains the gaze source interface, lazy webcam source, mouse source, settings normalization, typed event emitter, gaze processing, region mapping, dwell engine, and engine facade. Its settings normalizer uses an 800 ms default dwell and clamps/rounds engine dwell settings to the 500–2000 ms range in 100 ms steps.

### Browser extension

`apps/extension` contains a Manifest V3 manifest, Vite builds for popup/options pages and a content-script bundle, and a distribution verifier. The extension is **scaffolding only**: the popup/options pages are placeholders, and the content script currently only checks the stored site allowlist. It does not yet start gaze tracking, request camera access, calibrate, or click page elements. Do not treat it as a working extension yet.

To inspect the scaffold in Chrome, run `npm run build`, open `chrome://extensions`, enable **Developer mode**, choose **Load unpacked**, and select `apps/extension/dist`. This verifies only that the scaffold loads; it does not enable gaze control.

## Current limitations

- **Firebase:** The `firebase` package and blank environment-variable template are present, but Firebase Auth, Firestore persistence, rules, and deployment configuration have not been connected. Login/signup screens are not backed by Firebase. App settings use local storage; help/history screens are demo data.
- **Media:** The media screen is a mock player with external YouTube and Netflix launcher links. It does not implement the YouTube IFrame Player API or YouTube search.
- **Extension:** The buildable MV3 scaffold is not yet a functional gaze-control extension.
- **Gaze coverage:** The shared engine and dwell hook are present, but not every control across every screen is registered as a dwell target.
- **Human verification:** Webcam permission and real-user calibration accuracy, extension loading/behavior in Chrome, Firebase setup, and deployment all require manual testing.
- The web production build currently emits a large-chunk advisory; it does not fail the build.

## Environment variables

`apps/web/.env.example` lists placeholders for:

```text
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
VITE_YOUTUBE_API_KEY=
```

No real values are included in the repository. These integrations are not currently wired into the app. If you create a local `apps/web/.env`, keep it private and do not commit it.

## Repository layout

```text
apps/
  web/                 React/Vite application and local face-mesh assets
  extension/           Manifest V3 extension scaffold and build scripts
packages/
  shared-gaze/         Shared gaze sources, processing, dwell engine, tests
docs/
  Gaze_Controlled_Assistive_Platform_Build_Deploy_Guide_v1.0.pdf
  Gaze_Controlled_Navigation_Project_Report.pdf
scripts/
  check-no-direct-webgazer.mjs
AGENTS.md              Project build and privacy instructions
```

## Useful commands

Run these from the repository root:

```powershell
npm run dev
npm run typecheck
npm run lint
npm run test
npm run build
npm run check:webgazer
```

- `npm run test` runs the shared-gaze Vitest suite.
- `npm run build` builds the web app and extension, then checks the extension distribution.
- `npm run check:webgazer` checks that application/extension source does not bypass the shared package.
- The current `lint` workspace script runs TypeScript checking; ESLint is not configured.

The automated checks above passed in the latest run. The web build printed the large-chunk advisory noted above. Automated checks do not replace the human verification items in [Current limitations](#current-limitations).

## Changes implemented to date

- Restructured the existing React/Vite UI into an npm-workspaces monorepo.
- Added the shared gaze package, settings normalization, gaze processing, region mapping, dwell handling, and test coverage.
- Added explicit webcam start/stop controls, locally served face-mesh assets, a visible face-preview box using the same camera stream, and mouse-input fallback.
- Added a nine-point training and five-point validation calibration flow, local metadata storage, viewport-staleness notice, pixel-based scoring, and a minimum-sample guard.
- Added the Manifest V3 extension scaffold and build verification script.
- Added the supplied project guide and report under `docs/`, and copied the project-specific agent instructions to `AGENTS.md`.
