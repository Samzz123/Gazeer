import { describe, expect, it } from 'vitest';
import { calculateMeanErrorPx, getCalibrationAccuracyLabel } from './calibrationManager';

describe('calibration accuracy', () => {
  it('calculates the mean Euclidean error in pixels', () => {
    expect(calculateMeanErrorPx([{ x: 3, y: 4 }, { x: 0, y: 0 }], { x: 0, y: 0 })).toBe(2.5);
  });

  it('does not report an error without predictions and labels measured accuracy', () => {
    expect(calculateMeanErrorPx([], { x: 0, y: 0 })).toBeNull();
    expect(getCalibrationAccuracyLabel(99.9)).toBe('Good');
    expect(getCalibrationAccuracyLabel(100)).toBe('Usable');
    expect(getCalibrationAccuracyLabel(200)).toBe('Usable');
    expect(getCalibrationAccuracyLabel(200.1)).toBe('Poor');
  });
});
