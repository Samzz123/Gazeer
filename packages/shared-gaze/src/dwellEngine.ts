import type { ProcessedGazePoint, DwellSettings } from './types';
import { RegionMapper } from './regionMapper';
import { TypedEmitter } from './emitter';

export class DwellEngine {
  private activeId: string | null = null;

  constructor(private mapper: RegionMapper, private emitter: TypedEmitter, private getSettings: () => DwellSettings) {}

  update(point: ProcessedGazePoint) {
    const target = this.mapper.resolve(point.x, point.y);
    if (!target) {
      this.resetActive();
      return;
    }
    if (target.id !== this.activeId) {
      this.resetActive();
      this.activeId = target.id;
      target.startedAt = point.timestamp;
      target.progress = 0;
      target.fired = false;
    }
    if (target.fired) return;
    const elapsed = point.timestamp - (target.startedAt ?? point.timestamp);
    target.progress = Math.min(1, elapsed / this.getSettings().dwellTimeMs);
    this.emitter.emit('dwell-progress', { id: target.id, progress: target.progress });
    if (target.progress >= 1) {
      target.fired = true;
      this.emitter.emit('dwell-fire', { id: target.id });
    }
  }

  private resetActive() {
    if (this.activeId) {
      const target = (this.mapper as unknown as { targets: Map<string, { startedAt: number | null; progress: number; fired: boolean }> }).targets.get(this.activeId);
      if (target) { target.startedAt = null; target.progress = 0; target.fired = false; }
    }
    this.activeId = null;
  }
}
