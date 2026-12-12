export type GazeSourceKind = 'webgazer' | 'mouse' | 'mock';

export interface GazePoint {
  x: number;
 y: number;
 timestamp: number;
 source: GazeSourceKind;
}

export interface ProcessedGazePoint {
  x: number;
  y: number;
  timestamp: number;
  smoothed: boolean;
  inViewport: boolean;
}

export interface DwellTarget {
  id: string;
  element: HTMLElement;
  startedAt: number | null;
  progress: number;
  fired: boolean;
}

export interface CalibrationPoint {
  x: number;
  y: number;
  samples: number;
}

export interface CalibrationProfile {
  userId: string;
  deviceId: string;
  viewport: { width: number; height: number };
  points: CalibrationPoint[];
  accuracyScore: number;
  createdAt: number;
}

export interface DwellSettings {
  dwellTimeMs: number;
  smoothingEnabled: boolean;
  highContrast: boolean;
  largeTargets: boolean;
  autoPauseLookAway: boolean;
}
