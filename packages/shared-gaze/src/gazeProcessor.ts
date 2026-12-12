import type { GazePoint, ProcessedGazePoint, DwellSettings } from './types';
import { TypedEmitter } from './emitter';

export class GazeProcessor {
  private previous: ProcessedGazePoint | null = null;
  private lastOutput = -Infinity;

  constructor(private emitter: TypedEmitter, private getSettings: () => DwellSettings) {}

  process(point: GazePoint | null, viewport = { width: window.innerWidth, height: window.innerHeight }): ProcessedGazePoint | null {
    if (!point) return null;
    const inViewport = point.x >= 0 && point.y >= 0 && point.x <= viewport.width && point.y <= viewport.height;
    const x = Math.min(viewport.width, Math.max(0, point.x));
    const y = Math.min(viewport.height, Math.max(0, point.y));
    const settings = this.getSettings();
    const smoothed = settings.smoothingEnabled;
    const output = smoothed && this.previous
      ? { x: this.previous.x * 0.7 + x * 0.3, y: this.previous.y * 0.7 + y * 0.3 }
      : { x, y };
    const now = point.timestamp;
    if (now - this.lastOutput < 1000 / 30) return null;
    this.lastOutput = now;
    const result: ProcessedGazePoint = { ...output, timestamp: now, smoothed, inViewport };
    this.previous = result;
    return result;
  }
}
