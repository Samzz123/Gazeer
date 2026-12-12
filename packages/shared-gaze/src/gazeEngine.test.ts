import { describe, expect, it, vi } from 'vitest';
import { createGazeEngine } from './gazeEngine';
import type { GazePoint } from './types';
import type { GazeSource } from './mouseGazeSource';

describe('gaze engine lifecycle', () => {
  it('can retry a source after its first start attempt fails', async () => {
    const source: GazeSource = {
      start: vi.fn()
        .mockRejectedValueOnce(new Error('camera unavailable'))
        .mockResolvedValueOnce(undefined),
      stop: vi.fn(),
      pause: vi.fn(),
      resume: vi.fn(),
      onPoint: vi.fn((_callback: (point: GazePoint | null) => void) => undefined),
    };
    const engine = createGazeEngine({
      source,
      settings: {
        dwellTimeMs: 800,
        smoothingEnabled: true,
        highContrast: false,
        largeTargets: false,
        autoPauseLookAway: false,
      },
    });

    await expect(engine.start()).rejects.toThrow('camera unavailable');
    await expect(engine.start()).resolves.toBeUndefined();
    expect(source.start).toHaveBeenCalledTimes(2);
  });

  it('forwards camera stream changes and unsubscribes cleanly', () => {
    let streamListener: ((stream: MediaStream | null) => void) | undefined;
    const source: GazeSource = {
      start: vi.fn().mockResolvedValue(undefined),
      stop: vi.fn(),
      pause: vi.fn(),
      resume: vi.fn(),
      onPoint: vi.fn(),
      onCameraStream: vi.fn(callback => {
        streamListener = callback;
        return () => { streamListener = undefined; };
      }),
    };
    const engine = createGazeEngine({
      source,
      settings: {
        dwellTimeMs: 800,
        smoothingEnabled: true,
        highContrast: false,
        largeTargets: false,
        autoPauseLookAway: false,
      },
    });
    const onStream = vi.fn();
    const unsubscribe = engine.onCameraStream(onStream);

    streamListener?.(null);
    unsubscribe();
    streamListener?.(null);

    expect(onStream).toHaveBeenCalledTimes(1);
    expect(onStream).toHaveBeenCalledWith(null);
  });
});
