import type { GazePoint } from './types';
import type { GazeSource } from './mouseGazeSource';

interface LazyWebGazerApi {
  begin(onFail?: () => void): Promise<unknown>;
  end(): void;
  pause(): void;
  resume(): Promise<void>;
  clearGazeListener(): void;
  setGazeListener(cb: (data: { x: number; y: number } | null, clock: number) => void): void;
  removeMouseEventListeners(): void;
  saveDataAcrossSessions(enabled: boolean): void;
  showVideoPreview(enabled: boolean): void;
  showFaceOverlay(enabled: boolean): void;
  showFaceFeedbackBox(enabled: boolean): void;
  showPredictionPoints(enabled: boolean): void;
  recordScreenPosition(x: number, y: number, eventType?: string): void;
  getTracker(): {
    getPositions(): unknown[] | null;
  };
  params: {
    faceMeshSolutionPath: string;
    videoElementId: string;
  };
}

let faceMeshRuntimePromise: Promise<void> | null = null;
type FaceMeshGlobal = typeof globalThis & { FaceMesh?: unknown };

export class WebGazerClient implements GazeSource {
  private cb: ((point: GazePoint | null) => void) | null = null;
  private api: LazyWebGazerApi | null = null;
  private running = false;
  private starting: Promise<void> | null = null;
  private lastPositions: unknown[] | null = null;
  private lastFaceSeenAt = -Infinity;
  private cameraStream: MediaStream | null = null;
  private cameraStreamListeners = new Set<(stream: MediaStream | null) => void>();

  async start(): Promise<void> {
    if (this.running) return;
    if (this.starting) return this.starting;
    this.starting = this.startCamera();
    try {
      await this.starting;
    } finally {
      this.starting = null;
    }
  }

  stop() {
    if (!this.api) return;
    const api = this.api;
    api.clearGazeListener();
    api.removeMouseEventListeners();
    this.notifyCameraStream(null);
    const video = document.getElementById(api.params.videoElementId);
    if (video instanceof HTMLVideoElement && video.srcObject instanceof MediaStream) {
      video.srcObject.getTracks().forEach(track => track.stop());
    }
    if (document.getElementById('webgazerVideoContainer')) api.end();
    this.api = null;
    this.running = false;
  }

  pause() { this.api?.pause(); }
  resume() { void this.api?.resume(); }
  onPoint(cb: (point: GazePoint | null) => void) { this.cb = cb; }
  recordScreenPosition(x: number, y: number) {
    this.api?.recordScreenPosition(x, y, 'click');
  }
  isFaceVisible() {
    const positions = this.api?.getTracker().getPositions() ?? null;
    if (positions && positions !== this.lastPositions) {
      this.lastPositions = positions;
      this.lastFaceSeenAt = performance.now();
    }
    return performance.now() - this.lastFaceSeenAt < 500;
  }
  onCameraStream(cb: (stream: MediaStream | null) => void) {
    this.cameraStreamListeners.add(cb);
    if (this.cameraStream) cb(this.cameraStream);
    return () => { this.cameraStreamListeners.delete(cb); };
  }

  private async startCamera() {
    try {
      await loadFaceMeshRuntime();
      const { default: api } = await import('webgazer');
      api.params.faceMeshSolutionPath = new URL('/mediapipe/face_mesh', window.location.origin).toString();
      api.showVideoPreview(false);
      api.showFaceOverlay(false);
      api.showFaceFeedbackBox(false);
      api.showPredictionPoints(false);
      api.saveDataAcrossSessions(false);
      this.api = api;
      await api.begin();
      // Synthetic dwell clicks have (0, 0) coordinates; only explicit calibration trains the model.
      api.removeMouseEventListeners();
      api.setGazeListener((data, clock) => {
        if (!data || !Number.isFinite(data.x) || !Number.isFinite(data.y)) return;
        this.cb?.({ x: data.x, y: data.y, timestamp: clock, source: 'webgazer' });
      });
      const video = document.getElementById(api.params.videoElementId);
      if (!(video instanceof HTMLVideoElement) || !(video.srcObject instanceof MediaStream)) {
        throw new Error('The active camera preview stream was unavailable.');
      }
      this.cameraStream = video.srcObject;
      this.notifyCameraStream(this.cameraStream);
      this.lastPositions = null;
      this.lastFaceSeenAt = -Infinity;
      this.api = api;
      this.running = true;
    } catch (error) {
      this.stop();
      this.api = null;
      this.running = false;
      throw new Error(cameraErrorMessage(error));
    }
  }

  private notifyCameraStream(stream: MediaStream | null) {
    this.cameraStream = stream;
    this.cameraStreamListeners.forEach(listener => listener(stream));
  }
}

function loadFaceMeshRuntime(): Promise<void> {
  if (typeof (globalThis as FaceMeshGlobal).FaceMesh === 'function') return Promise.resolve();
  if (faceMeshRuntimePromise) return faceMeshRuntimePromise;

  const runtimePromise = new Promise<void>((resolve, reject) => {
    const script = document.createElement('script');
    script.src = new URL('/mediapipe/face_mesh/face_mesh.js', window.location.origin).toString();
    script.async = true;
    script.onload = () => {
      if (typeof (globalThis as FaceMeshGlobal).FaceMesh === 'function') {
        resolve();
      } else {
        reject(new Error('The local face-mesh runtime loaded without its FaceMesh constructor.'));
      }
    };
    script.onerror = () => reject(new Error('The local face-mesh runtime could not be loaded.'));
    document.head.append(script);
  }).catch(error => {
    faceMeshRuntimePromise = null;
    throw error;
  });

  faceMeshRuntimePromise = runtimePromise;
  return runtimePromise;
}

export function createCameraGazeSource(): GazeSource {
  return new WebGazerClient();
}

function cameraErrorMessage(error: unknown): string {
  const name = error instanceof DOMException ? error.name : '';
  if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
    return 'Camera access was denied. Allow camera access in your browser settings, then try again.';
  }
  if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
    return 'No camera was found. Connect a camera or switch to mouse mode with ?input=mouse.';
  }
  if (name === 'NotReadableError' || name === 'TrackStartError') {
    return 'The camera is already in use by another app. Close it there and try again.';
  }
  if (error instanceof Error && error.message) return `Could not start eye tracking: ${error.message}`;
  return 'Could not start eye tracking. Check camera permission and try again.';
}
