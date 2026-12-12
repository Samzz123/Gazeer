import type { GazePoint } from './types';

export interface GazeSource {
  start(): Promise<void>;
  stop(): void;
  pause(): void;
  resume(): void;
  onPoint(cb: (point: GazePoint | null) => void): void;
  recordScreenPosition?(x: number, y: number): void;
  isFaceVisible?(): boolean;
  onCameraStream?(cb: (stream: MediaStream | null) => void): () => void;
}

export class MouseGazeSource implements GazeSource {
  private cb: ((point: GazePoint | null) => void) | null = null;
  private running = false;
  private handler = (event: MouseEvent) => this.cb?.({ x: event.clientX, y: event.clientY, timestamp: performance.now(), source: 'mouse' });

  start(): Promise<void> {
    this.running = true;
    window.addEventListener('mousemove', this.handler);
    return Promise.resolve();
  }
  stop() { this.running = false; window.removeEventListener('mousemove', this.handler); }
  pause() { if (this.running) window.removeEventListener('mousemove', this.handler); }
  resume() { if (this.running) window.addEventListener('mousemove', this.handler); }
  onPoint(cb: (point: GazePoint | null) => void) { this.cb = cb; }
}
