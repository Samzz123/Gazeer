# GazeAssist

GazeAssist is a React assistive interface with a shared gaze engine, webcam tracking, dwell interaction, and a mouse-input fallback.

## Run locally

Requirements: Node.js 20.19 or newer.

```powershell
npm install
npm run dev
```

Open the local URL printed by Vite, then sign in or open the app dashboard. Webcam tracking is **off by default**. Press **Enable Camera** to request permission. Once active, a small mirrored face-preview box uses the same camera stream as gaze tracking; hide it with its button. The browser must allow camera access; localhost and HTTPS are supported. To use the fallback, add `?input=mouse` to the URL.

For webcam calibration, open **Calibration** and press **Enable Camera & Calibrate**. Keep your face in view and look at each point. Calibration reports mean error in pixels only when gaze predictions were collected at all five validation points. Recalibration is required if the viewport changes by more than 10%.

## Privacy and implementation

Camera frames are processed locally and are not saved. Learned model data persistence is disabled. Only calibration metadata (viewport, target points, error score, timestamp, and a local device identifier) is stored in local storage. The face-mesh runtime assets are served locally from `apps/web/public/mediapipe/face_mesh`.

The gaze library is loaded only after the user enables the camera and is isolated in `packages/shared-gaze`. WebGazer is pinned to version `3.5.3` in that workspace. Its default mouse-training listeners are removed after startup; calibration is the only explicit training path.

## Useful commands

```powershell
npm run typecheck
npm run lint
npm run test
npm run build
npm run check:webgazer
```
