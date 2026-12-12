import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { MessageSquare, Play, Gamepad2, Bell, Eye, Target } from 'lucide-react'
import { useGazeTracking } from '../gaze/GazeProvider'
import type { CalibrationProfile } from '@gaze/shared-gaze'

const cards = [
  {
    title: 'Communicate',
    desc: 'Build sentences & speak aloud',
    icon: <MessageSquare size={28} className="text-[#3979E8]" />,
    iconBg: 'bg-blue-light',
    arrowColor: 'text-[#3979E8]',
    path: '/app/communicate',
  },
  {
    title: 'Watch & Media',
    desc: 'Watch YouTube, open Netflix',
    icon: <Play size={28} className="text-[#FF7A2F]" />,
    iconBg: 'bg-orange-light',
    arrowColor: 'text-[#FF7A2F]',
    path: '/app/media',
  },
  {
    title: 'Game',
    desc: 'Practise with a simple game',
    icon: <Gamepad2 size={28} className="text-purple-600" />,
    iconBg: 'bg-purple-50',
    arrowColor: 'text-purple-600',
    path: '/app/game',
  },
  {
    title: 'Help',
    desc: 'Alert your caregiver instantly',
    icon: <Bell size={28} className="text-green-600" />,
    iconBg: 'bg-green-50',
    arrowColor: 'text-green-600',
    path: '/app/help',
  },
]

export default function Dashboard() {
  const navigate = useNavigate()
  const { status, mouseMode } = useGazeTracking()
  const [accuracyPx] = useState(readCalibrationAccuracy)
  const trackingLabel = status === 'active'
    ? mouseMode ? 'Mouse tracking active' : 'Camera tracking active'
    : status === 'starting'
      ? 'Starting…'
      : 'Camera off'

  return (
    <div>
      {/* Welcome */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="text-3xl font-extrabold text-navy mb-1">
          Welcome to GazeAssist 👋
        </h1>
        <p className="text-navy/60">Control, Communicate, and Explore — With Your Eyes.</p>
      </motion.div>

      {/* Status row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
        <div className="bg-white rounded-2xl p-5 shadow-card flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-blue-light flex items-center justify-center">
            <Eye size={22} className="text-[#3979E8]" />
          </div>
          <div>
            <p className="text-navy/60 text-xs">Eye Tracking</p>
            <p className="font-bold text-navy">{trackingLabel}</p>
          </div>
          <span className={`ml-auto w-2.5 h-2.5 rounded-full ${status === 'active' ? 'bg-green-400 animate-pulse' : status === 'error' ? 'bg-red-400' : 'bg-gray-300'}`} />
        </div>

        <div className="bg-white rounded-2xl p-5 shadow-card flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-orange-light flex items-center justify-center">
            <Target size={22} className="text-[#FF7A2F]" />
          </div>
          <div>
            <p className="text-navy/60 text-xs">Calibration</p>
            <p className="font-bold text-navy">{accuracyPx === null ? 'Not calibrated' : `${Math.round(accuracyPx)} px error`}</p>
          </div>
          <button
            onClick={() => navigate('/app/calibration')}
            className="ml-auto text-xs font-semibold text-[#3979E8] hover:underline"
          >
            {accuracyPx === null ? 'Calibrate' : 'Recalibrate'}
          </button>
        </div>

        <div className="bg-white rounded-2xl p-5 shadow-card flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-green-50 flex items-center justify-center">
            <Bell size={22} className="text-green-600" />
          </div>
          <div>
            <p className="text-navy/60 text-xs">Alerts Today</p>
            <p className="font-bold text-navy">2 sent</p>
          </div>
          <button
            onClick={() => navigate('/app/help')}
            className="ml-auto text-xs font-semibold text-[#3979E8] hover:underline"
          >
            View
          </button>
        </div>
      </div>

      {/* Feature cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {cards.map((c, i) => (
          <motion.div
            key={c.title}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.07 }}
            whileHover={{ y: -3, boxShadow: '0 8px 32px 0 rgba(20,43,85,0.14)' }}
            onClick={() => navigate(c.path)}
            className="bg-white rounded-2xl p-6 shadow-card cursor-pointer flex items-center gap-5 group"
            role="button"
            tabIndex={0}
            onKeyDown={e => e.key === 'Enter' && navigate(c.path)}
          >
            <div className={`w-16 h-16 rounded-2xl ${c.iconBg} flex items-center justify-center flex-shrink-0`}>
              {c.icon}
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-bold text-navy text-xl">{c.title}</h3>
              <p className="text-navy/60 text-sm mt-0.5">{c.desc}</p>
            </div>
            <span className={`text-2xl font-bold ${c.arrowColor} opacity-60 group-hover:opacity-100 transition-opacity`}>
              →
            </span>
          </motion.div>
        ))}
      </div>

      {/* Calibration CTA */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
        className="mt-6 bg-gradient-to-r from-navy to-[#3979E8] rounded-2xl p-6 flex items-center justify-between"
      >
        <div>
          <p className="text-white/70 text-sm">Ready to calibrate?</p>
          <p className="text-white font-bold text-lg">Improve your gaze accuracy</p>
        </div>
        <button
          onClick={() => navigate('/app/calibration')}
          className="px-6 py-3 rounded-full bg-white text-navy font-bold text-sm hover:bg-blue-light transition-colors"
        >
          Start Calibration
        </button>
      </motion.div>
    </div>
  )
}

function readCalibrationAccuracy(): number | null {
  const stored = localStorage.getItem('gazeassist-calibration-profile')
  if (!stored) return null
  try {
    const profile = JSON.parse(stored) as CalibrationProfile
    return Number.isFinite(profile.accuracyScore) ? profile.accuracyScore : null
  } catch {
    return null
  }
}
