import type { DwellSettings } from './types';

export const DEFAULT_DWELL_SETTINGS: DwellSettings = {
  dwellTimeMs: 800,
  smoothingEnabled: true,
  highContrast: false,
  largeTargets: false,
  autoPauseLookAway: false,
};

export function normalizeSettings(partial: Partial<DwellSettings> = {}): DwellSettings {
  const merged = { ...DEFAULT_DWELL_SETTINGS, ...partial };
  const rounded = Math.round(merged.dwellTimeMs / 100) * 100;
  return { ...merged, dwellTimeMs: Math.min(2000, Math.max(500, rounded)) };
}
