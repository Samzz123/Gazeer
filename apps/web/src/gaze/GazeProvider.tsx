import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { Camera } from 'lucide-react'
import { createCameraGazeSource, createGazeEngine, MouseGazeSource, normalizeSettings } from '@gaze/shared-gaze'
import type { DwellSettings } from '@gaze/shared-gaze'
import { useSettings } from '../context/SettingsContext'

type Engine = ReturnType<typeof createGazeEngine>
type TrackingStatus = 'off' | 'starting' | 'active' | 'error'

interface GazeContextValue {
  engine: Engine
  status: TrackingStatus
  error: string | null
  mouseMode: boolean
  cameraStream: MediaStream | null
  cameraPreviewVisible: boolean
  setCameraPreviewVisible: (visible: boolean) => void
  startTracking: () => Promise<boolean>
  stopTracking: () => void
}

const GazeContext = createContext<GazeContextValue | null>(null)

export function GazeProvider({ children }: { children: React.ReactNode }) {
  const { settings } = useSettings()
  const cursorRef = useRef<HTMLDivElement>(null)
  const progressRef = useRef<SVGCircleElement>(null)
  const [status, setStatus] = useState<TrackingStatus>('off')
  const [error, setError] = useState<string | null>(null)
  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null)
  const [showCameraPreview, setShowCameraPreview] = useState(true)

  const mouseMode = typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('input') === 'mouse'

  const engine = useMemo(() => {
    const shared: DwellSettings = normalizeSettings({
      dwellTimeMs: settings.dwellDuration,
      smoothingEnabled: true,
      highContrast: settings.highContrast,
      largeTargets: settings.largeButtons,
      autoPauseLookAway: false,
    })
    const source = mouseMode ? new MouseGazeSource() : createCameraGazeSource()
    return createGazeEngine({ source, settings: shared })
  }, [mouseMode])

  useEffect(() => {
    const onPoint = (payload: unknown) => {
      const point = payload as { x: number; y: number }
      const cursor = cursorRef.current
      if (!cursor) return
      cursor.style.transform = `translate3d(${point.x - 20}px, ${point.y - 20}px, 0)`
      cursor.style.opacity = '1'
    }
    const onProgress = (payload: unknown) => {
      const { progress } = payload as { id: string; progress: number }
      const circle = progressRef.current
      if (circle) circle.style.strokeDashoffset = String(2 * Math.PI * 17 * (1 - progress))
    }
    engine.on('gaze-point', onPoint)
    engine.on('dwell-progress', onProgress)
    return () => {
      engine.off('gaze-point', onPoint)
      engine.off('dwell-progress', onProgress)
      engine.stop()
    }
  }, [engine])

  useEffect(() => engine.onCameraStream(setCameraStream), [engine])

  useEffect(() => {
    engine.updateSettings({
      dwellTimeMs: settings.dwellDuration,
      highContrast: settings.highContrast,
      largeTargets: settings.largeButtons,
    })
  }, [engine, settings.dwellDuration, settings.highContrast, settings.largeButtons])

  const startTracking = useCallback(async () => {
    if (status === 'active') return true
    if (status === 'starting') return false
    setStatus('starting')
    setError(null)
    try {
      await engine.start()
      setStatus('active')
      return true
    } catch (startError) {
      setStatus('error')
      setError(startError instanceof Error ? startError.message : 'Could not start eye tracking.')
      return false
    }
  }, [engine, status])

  const stopTracking = useCallback(() => {
    engine.stop()
    setStatus('off')
    setError(null)
    setShowCameraPreview(true)
    if (cursorRef.current) cursorRef.current.style.opacity = '0'
  }, [engine])

  return (
    <GazeContext.Provider value={{
      engine,
      status,
      error,
      mouseMode,
      cameraStream,
      cameraPreviewVisible: showCameraPreview,
      setCameraPreviewVisible: setShowCameraPreview,
      startTracking,
      stopTracking,
    }}>
      {children}
      {status === 'active' && (
        <div
          ref={cursorRef}
          aria-hidden="true"
          style={{
            position: 'fixed',
            left: 0,
            top: 0,
            width: 40,
            height: 40,
            pointerEvents: 'none',
            zIndex: 2147483647,
            transition: 'transform 33ms linear',
            opacity: 0,
          }}
        >
          <svg width="40" height="40" viewBox="0 0 40 40">
            <circle cx="20" cy="20" r="17" fill="rgba(57,121,232,.14)" stroke="white" strokeWidth="2" />
            <circle
              ref={progressRef}
              cx="20" cy="20" r="17" fill="none" stroke="#3979e8" strokeWidth="4"
              strokeDasharray={String(2 * Math.PI * 17)}
              strokeDashoffset={String(2 * Math.PI * 17)}
              strokeLinecap="round"
              transform="rotate(-90 20 20)"
            />
            <circle cx="20" cy="20" r="4" fill="#3979e8" />
          </svg>
        </div>
      )}
    </GazeContext.Provider>
  )
}

export function useGazeEngine() {
  return useGazeContext().engine
}

export function useGazeTracking() {
  return useGazeContext()
}

function useGazeContext() {
  const context = useContext(GazeContext)
  if (!context) throw new Error('useGazeTracking must be used within GazeProvider')
  return context
}

export function CameraPreview({
  stream,
  visible,
  status,
  onEnable,
  onVisibilityChange,
}: {
  stream: MediaStream | null
  visible: boolean
  status: TrackingStatus
  onEnable: () => void
  onVisibilityChange: (visible: boolean) => void
}) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [playbackError, setPlaybackError] = useState(false)

  useEffect(() => {
    const video = videoRef.current
    if (!video || !stream) return
    video.srcObject = stream
    void video.play()
      .then(() => setPlaybackError(false))
      .catch(() => setPlaybackError(true))
    return () => {
      video.pause()
      video.srcObject = null
    }
  }, [stream, visible])

  if (!visible) {
    return (
      <button
        type="button"
        onClick={() => onVisibilityChange(true)}
        className="rounded-full bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-900 shadow-sm"
        aria-label="Show face preview"
      >
        Show face
      </button>
    )
  }

  return (
    <aside
      aria-label="Camera face preview"
      className="relative w-48 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-slate-950 shadow-sm"
    >
      <div className="relative aspect-video bg-slate-900">
        {stream ? (
          <>
            <video
              ref={videoRef}
              autoPlay
              muted
              playsInline
              aria-label="Live camera preview"
              className="h-full w-full object-cover"
              style={{ transform: 'scaleX(-1)' }}
            />
            {playbackError && (
              <div className="absolute inset-0 flex items-center justify-center bg-slate-950/90 p-3 text-center text-xs text-white">
                Camera preview is unavailable. Eye tracking may still be active.
              </div>
            )}
          </>
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-1 p-2 text-center text-white">
            <Camera size={22} />
            <p className="text-xs font-medium">
              {status === 'starting' ? 'Starting camera…' : status === 'error' ? 'Camera unavailable' : 'Camera preview off'}
            </p>
            <button
              type="button"
              onClick={onEnable}
              disabled={status === 'starting'}
              className="rounded-md bg-white/15 px-2 py-1 text-xs font-semibold disabled:opacity-60"
              aria-label="Enable camera to show face preview"
            >
              {status === 'starting' ? 'Please wait' : 'Enable camera'}
            </button>
          </div>
        )}
        <button
          type="button"
          onClick={() => onVisibilityChange(false)}
          className="absolute right-2 top-2 rounded-md bg-slate-950/75 px-2 py-1 text-xs font-semibold text-white"
          aria-label="Hide camera preview"
        >
          Hide
        </button>
      </div>
      <p className="px-3 py-2 text-xs font-medium text-white">
        {stream ? 'Face preview · gaze cursor overlays the page' : 'Camera preview · local only'}
      </p>
    </aside>
  )
}
