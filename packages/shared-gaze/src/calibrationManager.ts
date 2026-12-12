export interface ScreenPoint {
  x: number;
  y: number;
}

export type CalibrationAccuracyLabel = 'Good' | 'Usable' | 'Poor';

export function calculateMeanErrorPx(samples: readonly ScreenPoint[], target: ScreenPoint): number | null {
  if (samples.length === 0) return null;
  return samples.reduce((sum, point) => sum + Math.hypot(point.x - target.x, point.y - target.y), 0) / samples.length;
}

export function getCalibrationAccuracyLabel(errorPx: number): CalibrationAccuracyLabel {
  if (errorPx < 100) return 'Good';
  return errorPx <= 200 ? 'Usable' : 'Poor';
}
