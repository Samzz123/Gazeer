import { describe, expect, it } from 'vitest';
import { DEFAULT_DWELL_SETTINGS, normalizeSettings } from './settings';

describe('settings', () => {
  it('fills defaults', () => {
    expect(normalizeSettings()).toEqual(DEFAULT_DWELL_SETTINGS);
  });
  it('clamps and rounds dwell time', () => {
    expect(normalizeSettings({ dwellTimeMs: 430 }).dwellTimeMs).toBe(500);
    expect(normalizeSettings({ dwellTimeMs: 1249 }).dwellTimeMs).toBe(1200);
    expect(normalizeSettings({ dwellTimeMs: 2500 }).dwellTimeMs).toBe(2000);
  });
});
