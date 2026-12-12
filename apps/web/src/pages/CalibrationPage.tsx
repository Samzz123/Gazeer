import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import PageHeader from '../components/PageHeader'
import ProgressRing from '../components/ProgressRing'
import Button from '../components/Button'
import { useGazeTracking } from '../gaze/GazeProvider'
import { calculateMeanErrorPx, getCalibrationAccuracyLabel } from '@gaze/shared-gaze'
import type { CalibrationPoint, CalibrationProfile } from '@gaze/shared-gaze'

const TRAINING_POINTS = [
  { x: 0.08, y: 0.08 }, { x: 0.5, y: 0.08 }, { x: 0.92, y: 0.08 },
  { x: 0.08, y: 0.5 }, { x: 0.5, y: 0.5 }, { x: 0.92, y: 0.5 },
  { x: 0.08, y: 0.92 }, { x: 0.5, y: 0.92 }, { x: 0.92, y: 0.92 },
]

const VALIDATION_POINTS = [
  { x: 0.5, y: 0.5 },
  { x: 0.25, y: 0.25 },
  { x: 0.75, y: 0.25 },
  { x: 0.25, y: 0.75 },
  { x: 0.75, y: 0.75 },
]

const MIN_VALIDATION_SAMPLES = 10

type Phase = 'idle' | 'training' | 'validation' | 'done'

export default function CalibrationPage() {
  const { engine, status, error, mouseMode, startTracking } = useGazeTracking()
  const [phase, setPhase] = useState<Phase>('idle')
  const [activeIndex, setActiveIndex] = useState(0)
  const [progress, setProgress] = useState(0)
  const [accuracyPx, setAccuracyPx] = useState<number | null>(null)
  const [calibrationError, setCalibrationError] = useState<string | null>(null)
  const [faceVisible, setFaceVisible] = useState(false)
  const [viewportStale, setViewportStale] = useState(() => isSavedViewportStale())
  const trainingSamples = useRef<number[]>(Array(TRAINING_POINTS.length).fill(0))
  const validationErrors = useRef<number[]>([])
  const predictions = useRef<Array<{ x: number; y: number }>>([])

  useEffect(() => {
    if (phase !== 'training') return
    const point = TRAINING_POINTS[activeIndex]
    let activeTime = 0
    let previousTick = performance.now()
    let captured = 0
    const timer = window.setInterval(() => {
      const now = performance.now()
      const hasFace = engine.calibration.hasFace()
      if (hasFace) activeTime += now - previousTick
      previousTick = now
      setFaceVisible(hasFace)
      setProgress(Math.min(1, activeTime / 2000))
      while (hasFace && captured < 5 && activeTime >= 800 + captured * 240) {
        engine.calibration.record(point.x * window.innerWidth, point.y * window.innerHeight)
        captured += 1
      }
      if (activeTime < 2000) return
      trainingSamples.current[activeIndex] = captured
      window.clearInterval(timer)
      setProgress(0)
      if (activeIndex + 1 < TRAINING_POINTS.length) {
        setActiveIndex(activeIndex + 1)
      } else {
        setActiveIndex(0)
        setPhase('validation')
      }
    }, 40)
    return () => window.clearInterval(timer)
  }, [activeIndex, engine, phase])

  useEffect(() => {
    if (phase !== 'validation') return
    const target = VALIDATION_POINTS[activeIndex]
    const startedAt = performance.now()
    predictions.current = []
    const onGazePoint = (payload: unknown) => {
      const point = payload as { x: number; y: number }
      if (performance.now() - startedAt >= 500 && Number.isFinite(point.x) && Number.isFinite(point.y)) {
        predictions.current.push(point)
      }
    }
    engine.on('gaze-point', onGazePoint)
    const timer = window.setInterval(() => {
      const elapsed = performance.now() - startedAt
      setProgress(Math.min(1, elapsed / 1500))
      if (elapsed < 1500) return
      window.clearInterval(timer)
      engine.off('gaze-point', onGazePoint)
      if (predictions.current.length >= MIN_VALIDATION_SAMPLES) {
        const x = target.x * window.innerWidth
        const y = target.y * window.innerHeight
        const error = calculateMeanErrorPx(predictions.current, { x, y })
        if (error !== null) validationErrors.current.push(error)
      }
      setProgress(0)
      if (activeIndex + 1 < VALIDATION_POINTS.length) {
        setActiveIndex(activeIndex + 1)
        return
      }
      const allPointsMeasured = validationErrors.current.length === VALIDATION_POINTS.length
      const score = allPointsMeasured
        ? validationErrors.current.reduce((sum, value) => sum + value, 0) / VALIDATION_POINTS.length
        : null
      setAccuracyPx(score)
      if (score === null) {
        setCalibrationError('Too few gaze samples were collected at one or more points. Improve lighting, keep your face steady, and recalibrate.')
      }
      if (score !== null) {
        try {
          saveCalibrationProfile(score, trainingSamples.current)
        } catch {
          setCalibrationError('The accuracy was measured but the local calibration profile could not be saved.')
        }
      }
      setPhase('done')
    }, 40)
    return () => {
      window.clearInterval(timer)
      engine.off('gaze-point', onGazePoint)
    }
  }, [activeIndex, engine, phase])

  const begin = async () => {
    setCalibrationError(null)
    setFaceVisible(false)
    if (!mouseMode && status !== 'active' && !(await startTracking())) return
    if (mouseMode) {
      setCalibrationError('Mouse mode does not calibrate webcam tracking. Remove ?input=mouse from the address to use your camera.')
      return
    }
    trainingSamples.current = Array(TRAINING_POINTS.length).fill(0)
    validationErrors.current = []
    setAccuracyPx(null)
    setActiveIndex(0)
    setPhase('training')
  }

  const recalibrate = () => {
    setPhase('idle')
    setActiveIndex(0)
    setProgress(0)
    setAccuracyPx(null)
    setCalibrationError(null)
    setViewportStale(false)
  }

  const currentPoint = phase === 'training'
    ? TRAINING_POINTS[activeIndex]
    : phase === 'validation'
      ? VALIDATION_POINTS[activeIndex]
      : null
  const label = accuracyPx === null ? 'Not measured' : getCalibrationAccuracyLabel(accuracyPx)

  return (
    <div>
      <PageHeader title="Calibration" subtitle="Look at each point to train and measure gaze accuracy" />

      {currentPoint && createPortal(
        <>
          <div
            aria-hidden="true"
            className="fixed z-[2147483640] pointer-events-none"
            style={{
              left: `${currentPoint.x * window.innerWidth}px`,
              top: `${currentPoint.y * window.innerHeight}px`,
              transform: 'translate(-50%, -50%)',
            }}
          >
            <svg width="68" height="68" viewBox="0 0 68 68">
              <circle cx="34" cy="34" r="28" fill="white" fillOpacity=".85" stroke="#dbe7fb" strokeWidth="5" />
              <circle
                cx="34" cy="34" r="28" fill="none" stroke="#ff7a2f" strokeWidth="5"
                strokeDasharray={String(2 * Math.PI * 28)}
                strokeDashoffset={String(2 * Math.PI * 28 * (1 - progress))}
                strokeLinecap="round" transform="rotate(-90 34 34)"
              />
              <circle cx="34" cy="34" r="11" fill="#3979e8" />
            </svg>
          </div>
          <div className="fixed z-[2147483641] top-3 left-1/2 -translate-x-1/2 rounded-full bg-white px-5 py-2 shadow-lg text-sm font-semibold text-navy">
            {phase === 'training'
              ? `Calibration point ${activeIndex + 1} of ${TRAINING_POINTS.length}`
              : `Accuracy check ${activeIndex + 1} of ${VALIDATION_POINTS.length}`}
          </div>
        </>,
        document.body,
      )}

      <div className="grid lg:grid-cols-2 gap-8">
        <div className="bg-white rounded-3xl p-8 shadow-card flex flex-col items-center justify-center min-h-[320px]">
          <ProgressRing progress={phase === 'done' ? 100 : Math.round(progress * 100)} size={112} strokeWidth={10}>
            <span className="text-xl font-bold text-navy">{Math.round(progress * 100)}%</span>
          </ProgressRing>
          <div className="mt-5 text-center">
            {phase === 'idle' && (
              <>
                <p className="font-semibold text-navy">Camera calibration</p>
                <p className="text-navy/60 text-sm mt-2 max-w-sm">
                  The camera starts only when you press the button. Keep your face visible, then look at each point as it appears.
                </p>
              </>
            )}
            {phase === 'training' && (
              <>
                <p className="font-semibold text-[#FF7A2F]">Training gaze points…</p>
                <p className="text-navy/60 text-sm mt-2">
                  {faceVisible
                    ? 'Look steadily at the point until it moves.'
                    : "I can't see your face. Please move into the light."}
                </p>
              </>
            )}
            {phase === 'validation' && (
              <>
                <p className="font-semibold text-[#3979E8]">Measuring accuracy…</p>
                <p className="text-navy/60 text-sm mt-2">Continue looking at each point.</p>
              </>
            )}
            {phase === 'done' && (
              <>
                <p className="font-semibold text-navy">Calibration {label.toLowerCase()}</p>
                <p className="text-3xl font-extrabold text-navy mt-1">
                  {accuracyPx === null ? '—' : `${Math.round(accuracyPx)} px`}
                </p>
                <p className="text-navy/60 text-sm">Mean gaze error across five validation points</p>
                {accuracyPx === null && (
                  <p className="text-amber-800 text-sm mt-2">
                    No reliable score is available yet. Check camera permission, lighting, and face position, then try again.
                  </p>
                )}
              </>
            )}
          </div>
        </div>

        <div className="flex flex-col gap-5">
          <div className="bg-blue-light rounded-2xl p-5">
            <p className="font-semibold text-navy mb-3 text-sm">Before you start</p>
            <ul className="flex flex-col gap-2 text-sm text-navy/70">
              <li>Keep the camera near eye level; sit at a steady distance and keep your head still.</li>
              <li>Use even front lighting and avoid strong backlight or glare.</li>
              <li>Look at the blue centre of each point while its ring fills.</li>
              <li>Only the calibration profile is kept locally; camera frames are not saved.</li>
            </ul>
          </div>

          {viewportStale && (
            <p role="status" className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
              Your saved calibration was made at a different viewport size. Recalibrate for this window.
            </p>
          )}
          {(error || calibrationError) && (
            <p role="alert" className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
              {calibrationError || error}
            </p>
          )}

          <div className="flex flex-col gap-3">
            {phase === 'idle' && (
              <Button onClick={() => void begin()} fullWidth size="lg">
                {status === 'active' ? 'Start Calibration' : 'Enable Camera & Calibrate'}
              </Button>
            )}
            {phase === 'done' && (
              <Button onClick={recalibrate} fullWidth size="lg">Recalibrate</Button>
            )}
            {(phase === 'training' || phase === 'validation') && (
              <Button onClick={recalibrate} variant="outline" fullWidth>Cancel calibration</Button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

function isSavedViewportStale(): boolean {
  const stored = localStorage.getItem('gazeassist-calibration-profile')
  if (!stored) return false
  try {
    const profile = JSON.parse(stored) as CalibrationProfile
    return Math.abs(window.innerWidth - profile.viewport.width) / profile.viewport.width > 0.1
      || Math.abs(window.innerHeight - profile.viewport.height) / profile.viewport.height > 0.1
  } catch {
    return true
  }
}

function saveCalibrationProfile(accuracyScore: number, sampleCounts: number[]) {
  const deviceKey = 'gazeassist-device-id'
  const deviceId = localStorage.getItem(deviceKey) ?? crypto.randomUUID()
  localStorage.setItem(deviceKey, deviceId)
  const points: CalibrationPoint[] = TRAINING_POINTS.map((point, index) => ({
    x: point.x * window.innerWidth,
    y: point.y * window.innerHeight,
    samples: sampleCounts[index],
  }))
  const profile: CalibrationProfile = {
    userId: 'local',
    deviceId,
    viewport: { width: window.innerWidth, height: window.innerHeight },
    points,
    accuracyScore,
    createdAt: Date.now(),
  }
  localStorage.setItem('gazeassist-calibration-profile', JSON.stringify(profile))
}
