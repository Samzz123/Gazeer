import { useState, useEffect, useCallback, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Gamepad2, Timer, Trophy, RotateCcw } from 'lucide-react'
import PageHeader from '../components/PageHeader'
import Button from '../components/Button'

interface Bubble {
  id: number
  x: number
  y: number
  color: string
  size: number
  points: number
}

const COLORS = ['#3979E8', '#FF7A2F', '#9C27B0', '#4CAF50', '#F44336', '#FFC107']
const TIME_LIMIT = 30

let nextId = 0

function randomBubble(): Bubble {
  const size = Math.random() > 0.7 ? 48 : Math.random() > 0.4 ? 64 : 80
  const points = size < 50 ? 3 : size < 65 ? 2 : 1
  return {
    id: nextId++,
    x: 5 + Math.random() * 85,
    y: 10 + Math.random() * 75,
    color: COLORS[Math.floor(Math.random() * COLORS.length)],
    size,
    points,
  }
}

type GameState = 'idle' | 'playing' | 'over'

export default function GamePage() {
  const [gameState, setGameState] = useState<GameState>('idle')
  const [bubbles, setBubbles] = useState<Bubble[]>([])
  const [score, setScore] = useState(0)
  const [timeLeft, setTimeLeft] = useState(TIME_LIMIT)
  const [popped, setPopped] = useState<number[]>([])
  const [highScore, setHighScore] = useState(() => Number(localStorage.getItem('gazeassist-highscore') || '0'))
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const spawnRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const endGame = useCallback(() => {
    setGameState('over')
    if (intervalRef.current) clearInterval(intervalRef.current)
    if (spawnRef.current) clearInterval(spawnRef.current)
  }, [])

  const startGame = () => {
    setScore(0)
    setTimeLeft(TIME_LIMIT)
    setPopped([])
    setBubbles([randomBubble(), randomBubble(), randomBubble()])
    setGameState('playing')
  }

  useEffect(() => {
    if (gameState !== 'playing') return
    intervalRef.current = setInterval(() => {
      setTimeLeft(t => {
        if (t <= 1) { endGame(); return 0 }
        return t - 1
      })
    }, 1000)
    spawnRef.current = setInterval(() => {
      setBubbles(b => [...b.slice(-8), randomBubble()])
    }, 1200)
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
      if (spawnRef.current) clearInterval(spawnRef.current)
    }
  }, [gameState, endGame])

  useEffect(() => {
    if (gameState === 'over' && score > highScore) {
      setHighScore(score)
      localStorage.setItem('gazeassist-highscore', String(score))
    }
  }, [gameState, score, highScore])

  const popBubble = (b: Bubble) => {
    if (gameState !== 'playing') return
    setPopped(p => [...p, b.id])
    setScore(s => s + b.points)
    setTimeout(() => setBubbles(bs => bs.filter(x => x.id !== b.id)), 300)
  }

  return (
    <div>
      <PageHeader title="Gaze Pop" subtitle="Click the bubbles — faster ones score more!" />

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-white rounded-2xl p-4 shadow-card text-center">
          <Trophy size={20} className="text-[#FF7A2F] mx-auto mb-1" />
          <p className="text-2xl font-extrabold text-navy">{score}</p>
          <p className="text-navy/60 text-xs">Score</p>
        </div>
        <div className="bg-white rounded-2xl p-4 shadow-card text-center">
          <Timer size={20} className="text-[#3979E8] mx-auto mb-1" />
          <p className={`text-2xl font-extrabold ${timeLeft <= 5 && gameState === 'playing' ? 'text-red-500' : 'text-navy'}`}>
            {timeLeft}s
          </p>
          <p className="text-navy/60 text-xs">Time Left</p>
        </div>
        <div className="bg-white rounded-2xl p-4 shadow-card text-center">
          <Gamepad2 size={20} className="text-purple-600 mx-auto mb-1" />
          <p className="text-2xl font-extrabold text-navy">{highScore}</p>
          <p className="text-navy/60 text-xs">Best Score</p>
        </div>
      </div>

      {/* Game arena */}
      <div className="bg-white rounded-3xl shadow-card overflow-hidden relative" style={{ height: '420px' }}>
        {/* Background pattern */}
        <div className="absolute inset-0 bg-gradient-to-br from-blue-light/50 via-white to-orange-light/30" />

        {/* Idle overlay */}
        {gameState === 'idle' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 z-10">
            <div className="text-6xl">🎮</div>
            <h3 className="text-2xl font-bold text-navy">Ready to Play?</h3>
            <p className="text-navy/60 text-center max-w-xs">Pop as many bubbles as you can in {TIME_LIMIT} seconds!</p>
            <Button onClick={startGame} size="lg">Start Game</Button>
          </div>
        )}

        {/* Game over overlay */}
        {gameState === 'over' && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="absolute inset-0 flex flex-col items-center justify-center gap-4 z-10 bg-white/80 backdrop-blur-sm"
          >
            <div className="text-6xl">🏆</div>
            <h3 className="text-2xl font-bold text-navy">Time's Up!</h3>
            <div className="text-center">
              <p className="text-4xl font-extrabold text-[#FF7A2F]">{score}</p>
              <p className="text-navy/60">points</p>
            </div>
            {score === highScore && score > 0 && (
              <p className="text-green-600 font-bold text-sm">🎉 New High Score!</p>
            )}
            <Button onClick={startGame} size="lg" className="flex items-center gap-2">
              <RotateCcw size={18} /> Play Again
            </Button>
          </motion.div>
        )}

        {/* Bubbles */}
        <AnimatePresence>
          {gameState === 'playing' && bubbles.map(b => (
            <motion.button
              key={b.id}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 2, opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => popBubble(b)}
              className="absolute rounded-full flex items-center justify-center font-bold text-white shadow-md hover:brightness-110 cursor-pointer focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#3979E8]"
              style={{
                left: `${b.x}%`,
                top: `${b.y}%`,
                width: b.size,
                height: b.size,
                backgroundColor: b.color,
                transform: 'translate(-50%, -50%)',
              }}
              aria-label={`Pop bubble — ${b.points} point${b.points > 1 ? 's' : ''}`}
            >
              <span className="text-xs">{b.points === 3 ? '★' : b.points === 2 ? '◆' : '●'}</span>
            </motion.button>
          ))}
        </AnimatePresence>

        {/* Timer bar */}
        {gameState === 'playing' && (
          <div className="absolute bottom-0 left-0 right-0 h-2 bg-gray-100">
            <motion.div
              className="h-2 bg-[#3979E8]"
              style={{ width: `${(timeLeft / TIME_LIMIT) * 100}%` }}
              transition={{ duration: 0.9 }}
            />
          </div>
        )}
      </div>

      {/* Legend */}
      <div className="mt-4 flex gap-4 flex-wrap justify-center text-sm text-navy/60">
        <span>★ Small = 3pts</span>
        <span>◆ Medium = 2pts</span>
        <span>● Large = 1pt</span>
      </div>
    </div>
  )
}
