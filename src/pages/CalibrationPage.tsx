import { useState, useEffect, useCallback } from 'react'
import { motion } from 'framer-motion'
import PageHeader from '../components/PageHeader'
import ProgressRing from '../components/ProgressRing'
import Button from '../components/Button'

const DOT_POSITIONS = [
  { row: 0, col: 0 }, { row: 0, col: 1 }, { row: 0, col: 2 },
  { row: 1, col: 0 }, { row: 1, col: 1 }, { row: 1, col: 2 },
  { row: 2, col: 0 }, { row: 2, col: 1 }, { row: 2, col: 2 },
]

type Phase = 'idle' | 'calibrating' | 'testing' | 'done'

export default function CalibrationPage() {
  const [phase, setPhase] = useState<Phase>('idle')
  const [activeDot, setActiveDot] = useState(0)
  const [fillProgress, setFillProgress] = useState(0)
  const [accuracy, setAccuracy] = useState(0)
  const [dotsDone, setDotsDone] = useState<number[]>([])

  const advance = useCallback(() => {
    if (activeDot < 8) {
      setActiveDot(d => d + 1)
      setDotsDone(d => [...d, activeDot])
      setFillProgress(0)
    } else {
      setDotsDone([...Array(9).keys()])
      setPhase('testing')
      setTimeout(() => {
        setAccuracy(Math.floor(Math.random() * 8) + 90)
        setPhase('done')
      }, 2000)
    }
  }, [activeDot])

  useEffect(() => {
    if (phase !== 'calibrating') return
    const iv = setInterval(() => {
      setFillProgress(p => {
        if (p >= 100) { advance(); return 0 }
        return p + 5
      })
    }, 75)
    return () => clearInterval(iv)
  }, [phase, advance])

  const start = () => {
    setPhase('calibrating')
    setActiveDot(0)
    setDotsDone([])
    setFillProgress(0)
    setAccuracy(0)
  }

  const recalibrate = () => {
    setPhase('idle')
    setActiveDot(0)
    setDotsDone([])
    setFillProgress(0)
    setAccuracy(0)
  }

  const overallPct = phase === 'done' ? 100 : Math.round(((dotsDone.length + fillProgress / 100) / 9) * 100)

  return (
    <div>
      <PageHeader title="Calibration" subtitle="Follow the dots to set up eye tracking" />

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Dot grid */}
        <div className="bg-white rounded-3xl p-8 shadow-card">
          <div className="grid grid-cols-3 gap-6 aspect-square max-w-xs mx-auto">
            {DOT_POSITIONS.map((_, i) => {
              const isDone = dotsDone.includes(i)
              const isActive = phase === 'calibrating' && activeDot === i
              return (
                <div key={i} className="flex items-center justify-center">
                  <div className="relative w-12 h-12">
                    {isActive && (
                      <>
                        <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 48 48">
                          <circle cx="24" cy="24" r="20" fill="none" stroke="#EAF2FF" strokeWidth="4" />
                          <circle
                            cx="24" cy="24" r="20"
                            fill="none" stroke="#FF7A2F" strokeWidth="4"
                            strokeDasharray={`${2 * Math.PI * 20}`}
                            strokeDashoffset={`${2 * Math.PI * 20 * (1 - fillProgress / 100)}`}
                            strokeLinecap="round"
                            style={{ transition: 'stroke-dashoffset 0.08s linear' }}
                          />
                        </svg>
                        <div className="absolute inset-2 rounded-full bg-[#FF7A2F] animate-pulse" />
                      </>
                    )}
                    {!isActive && (
                      <div
                        className={`w-full h-full rounded-full transition-all ${
                          isDone ? 'bg-green-400' : 'bg-[#3979E8]'
                        } ${phase === 'idle' ? 'opacity-30' : 'opacity-80'}`}
                      />
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Controls */}
        <div className="flex flex-col gap-5">
          <div className="bg-white rounded-3xl p-6 shadow-card flex flex-col items-center gap-4">
            <ProgressRing progress={overallPct} size={100} strokeWidth={10}>
              <span className="text-xl font-bold text-navy">{overallPct}%</span>
            </ProgressRing>

            {phase === 'idle' && (
              <div className="text-center">
                <p className="font-semibold text-navy">Ready to calibrate</p>
                <p className="text-navy/60 text-sm mt-1">Look at each dot until it fills</p>
              </div>
            )}
            {phase === 'calibrating' && (
              <div className="text-center">
                <p className="font-semibold text-[#FF7A2F]">Calibration in Progress...</p>
                <p className="text-navy/60 text-sm mt-1">Dot {dotsDone.length + 1} of 9</p>
                <div className="w-full bg-gray-100 rounded-full h-2 mt-3">
                  <motion.div
                    className="bg-[#FF7A2F] h-2 rounded-full"
                    style={{ width: `${overallPct}%` }}
                    transition={{ duration: 0.1 }}
                  />
                </div>
              </div>
            )}
            {phase === 'testing' && (
              <div className="text-center">
                <p className="font-semibold text-[#3979E8]">Testing accuracy...</p>
                <p className="text-navy/60 text-sm mt-1">Please hold still</p>
              </div>
            )}
            {phase === 'done' && (
              <div className="text-center">
                <p className="font-semibold text-green-600">Calibration Complete!</p>
                <p className="text-3xl font-extrabold text-navy mt-1">{accuracy}%</p>
                <p className="text-navy/60 text-sm">Accuracy Score</p>
              </div>
            )}
          </div>

          <div className="bg-blue-light rounded-2xl p-5">
            <p className="font-semibold text-navy mb-3 text-sm">Tips</p>
            <ul className="flex flex-col gap-2 text-sm text-navy/70">
              <li>• Keep your head steady</li>
              <li>• Follow the dots one by one</li>
              <li>• Ensure good lighting</li>
              <li>• Position camera at eye level</li>
            </ul>
          </div>

          <div className="flex flex-col gap-3">
            {phase === 'idle' && (
              <Button onClick={start} fullWidth size="lg">Start Calibration</Button>
            )}
            {phase === 'done' && (
              <>
                <Button onClick={start} fullWidth size="lg">Test Calibration</Button>
                <Button onClick={recalibrate} variant="outline" fullWidth>Recalibrate</Button>
              </>
            )}
            {(phase === 'calibrating' || phase === 'testing') && (
              <Button onClick={recalibrate} variant="outline" fullWidth>Cancel</Button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
