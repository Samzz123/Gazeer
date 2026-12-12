declare module 'webgazer' {
  export interface WebGazerApi {
    begin(onFail?: () => void): Promise<unknown>;
    end(): void;
    pause(): void;
    resume(): Promise<void>;
    setGazeListener(cb: (data: { x: number; y: number } | null, clock: number) => void): void;
    clearGazeListener(): void;
    removeMouseEventListeners(): void;
    saveDataAcrossSessions(enabled: boolean): void;
    showVideoPreview(enabled: boolean): void;
    showFaceOverlay(enabled: boolean): void;
    showFaceFeedbackBox(enabled: boolean): void;
    showPredictionPoints(enabled: boolean): void;
    recordScreenPosition(x: number, y: number, eventType?: string): void;
    getTracker(): {
      getPositions(): unknown[] | null;
    };
    params: {
      faceMeshSolutionPath: string;
      videoElementId: string;
    };
  }
  const webgazer: WebGazerApi;
  export default webgazer;
  export { webgazer };
}
