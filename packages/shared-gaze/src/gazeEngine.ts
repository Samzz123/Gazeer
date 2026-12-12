import type { GazeSource } from './mouseGazeSource';
import type { DwellSettings } from './types';
import { TypedEmitter } from './emitter';
import { GazeProcessor } from './gazeProcessor';
import { RegionMapper } from './regionMapper';
import { DwellEngine } from './dwellEngine';
import { normalizeSettings } from './settings';

export function createGazeEngine(options: { source: GazeSource; settings: DwellSettings }) {
  const emitter = new TypedEmitter();
  let settings = normalizeSettings(options.settings);
  const mapper = new RegionMapper();
  const processor = new GazeProcessor(emitter, () => settings);
  const dwell = new DwellEngine(mapper, emitter, () => settings);
  let started = false;

  options.source.onPoint(point => {
    const processed = processor.process(point);
    if (processed) {
      emitter.emit('gaze-point', processed);
      dwell.update(processed);
    }
  });

  return {
    start: () => {
      if (started) return Promise.resolve();
      started = true;
      return options.source.start().catch(error => {
        started = false;
        throw error;
      });
    },
    stop: () => { started = false; options.source.stop(); },
    pause: () => options.source.pause(),
    resume: () => options.source.resume(),
    registerTarget: (el: HTMLElement, id: string) => mapper.register(id, el),
    unregisterTarget: (id: string) => mapper.unregister(id),
    updateSettings: (partial: Partial<DwellSettings>) => { settings = normalizeSettings({ ...settings, ...partial }); },
    on: (event: string, cb: (payload: unknown) => void) => emitter.on(event, cb),
    off: (event: string, cb: (payload: unknown) => void) => emitter.off(event, cb),
    onCameraStream: (cb: (stream: MediaStream | null) => void) => options.source.onCameraStream?.(cb) ?? (() => undefined),
    calibration: {
      record: (x: number, y: number) => options.source.recordScreenPosition?.(x, y),
      hasFace: () => options.source.isFaceVisible?.() ?? false,
    },
  };
}
