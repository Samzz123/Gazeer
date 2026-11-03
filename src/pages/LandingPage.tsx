import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { Eye, MessageSquare, Play, Gamepad2, Shield, PlayCircle, CheckCircle, ArrowRight } from 'lucide-react'
import Navbar from '../components/Navbar'

const features = [
  {
    icon: <Eye size={28} className="text-[#3979E8]" />,
    title: 'Eye Tracking',
    desc: 'WebGazer-powered gaze detection — no hardware required.',
    bg: 'bg-blue-light',
  },
  {
    icon: <MessageSquare size={28} className="text-purple-500" />,
    title: 'Assistive Tools',
    desc: 'Communication, Media & Games.',
    bg: 'bg-purple-50',
  },
  {
    icon: <CheckCircle size={28} className="text-green-500" />,
    title: 'Accessible & Easy',
    desc: 'Designed for all abilities — no learning curve.',
    bg: 'bg-green-50',
  },
  {
    icon: <Shield size={28} className="text-[#FF7A2F]" />,
    title: 'Privacy First',
    desc: 'No video stored. Processing stays on your device.',
    bg: 'bg-orange-light',
  },
]

const steps = [
  { n: 1, title: 'Set Up Your Camera', desc: 'Allow webcam access and position yourself comfortably.' },
  { n: 2, title: 'Calibrate', desc: 'Follow 9 dots with your eyes to tune the tracking to you.' },
  { n: 3, title: 'Start Using', desc: 'Navigate, communicate, and play — entirely hands-free.' },
]

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-bg">
      <Navbar />

      {/* Hero */}
      <section className="max-w-6xl mx-auto px-6 pt-16 pb-20 flex flex-col lg:flex-row items-center gap-12">
        <motion.div
          className="flex-1 max-w-xl"
          initial={{ opacity: 0, x: -24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
        >
          <span className="inline-block bg-blue-light text-[#3979E8] text-xs font-semibold px-3 py-1.5 rounded-full mb-5 uppercase tracking-wide">
            Assistive Technology
          </span>
          <h1 className="text-5xl lg:text-6xl font-extrabold text-navy leading-tight mb-6">
            Control Your World<br />
            <span className="text-[#3979E8]">With Your Eyes</span>
          </h1>
          <p className="text-navy/60 text-lg leading-relaxed mb-8">
            GazeAssist is a web platform that lets you control your computer, communicate, and explore the internet — using only your gaze.
          </p>
          <div className="flex flex-wrap gap-4">
            <Link
              to="/signup"
              className="flex items-center gap-2 px-8 py-3.5 rounded-full bg-[#FF7A2F] text-white font-bold text-base hover:bg-orange-500 transition-colors shadow-sm"
            >
              Get Started <ArrowRight size={18} />
            </Link>
            <button className="flex items-center gap-2 px-7 py-3.5 rounded-full border-2 border-navy/20 text-navy font-semibold hover:border-navy/40 transition-colors">
              <PlayCircle size={20} className="text-[#3979E8]" /> Watch Demo
            </button>
          </div>
        </motion.div>

        {/* Hero illustration */}
        <motion.div
          className="flex-1 flex justify-center"
          initial={{ opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          <div className="relative w-full max-w-md">
            <div className="bg-gradient-to-br from-blue-light via-white to-orange-light rounded-3xl p-8 shadow-card">
              {/* Mock computer screen */}
              <div className="bg-navy rounded-2xl p-1.5 shadow-lg">
                <div className="bg-bg rounded-xl p-4">
                  <div className="flex gap-2 mb-3">
                    <span className="w-3 h-3 rounded-full bg-red-400" />
                    <span className="w-3 h-3 rounded-full bg-yellow-400" />
                    <span className="w-3 h-3 rounded-full bg-green-400" />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { icon: <Play size={18} className="text-white" />, label: 'Watch', bg: 'bg-[#3979E8]' },
                      { icon: <MessageSquare size={18} className="text-white" />, label: 'Talk', bg: 'bg-[#FF7A2F]' },
                      { icon: <Gamepad2 size={18} className="text-white" />, label: 'Game', bg: 'bg-purple-500' },
                      { icon: <Eye size={18} className="text-white" />, label: 'Track', bg: 'bg-green-500' },
                    ].map(({ icon, label, bg }) => (
                      <div key={label} className={`${bg} rounded-xl p-3 flex items-center gap-2`}>
                        {icon}
                        <span className="text-white text-xs font-bold">{label}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              {/* Person silhouette */}
              <div className="mt-4 flex justify-center">
                <div className="flex flex-col items-center gap-1 text-navy/30 text-xs">
                  <svg width="64" height="64" viewBox="0 0 64 64" fill="none">
                    <circle cx="32" cy="18" r="12" fill="#3979E8" opacity="0.3" />
                    <ellipse cx="32" cy="50" rx="18" ry="14" fill="#3979E8" opacity="0.2" />
                    <circle cx="32" cy="18" r="8" fill="#142B55" opacity="0.5" />
                  </svg>
                  <span>Gaze detected</span>
                </div>
                {/* Gaze dot animation */}
                <motion.div
                  className="absolute w-4 h-4 rounded-full bg-[#FF7A2F] opacity-70"
                  animate={{ x: [0, 30, -20, 10, -30, 0], y: [0, -10, 15, -5, 10, 0] }}
                  transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                  style={{ top: '45%', left: '55%' }}
                />
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Feature mini cards */}
      <section id="features" className="max-w-6xl mx-auto px-6 pb-20">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
              className="bg-white rounded-2xl p-5 shadow-card flex flex-col items-center text-center gap-3"
            >
              <div className={`w-12 h-12 rounded-2xl ${f.bg} flex items-center justify-center`}>{f.icon}</div>
              <div>
                <p className="font-bold text-navy text-sm">{f.title}</p>
                <p className="text-navy/50 text-xs mt-1 leading-relaxed">{f.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section id="about" className="bg-navy py-20">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-white mb-3">How It Works</h2>
            <p className="text-white/60">Get started in three simple steps</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {steps.map((s, i) => (
              <motion.div
                key={s.n}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.12 }}
                className="flex flex-col items-center text-center"
              >
                <div className="w-14 h-14 rounded-full bg-[#3979E8] flex items-center justify-center text-white text-xl font-bold mb-4 shadow-lg">
                  {s.n}
                </div>
                <h3 className="text-white font-bold text-lg mb-2">{s.title}</h3>
                <p className="text-white/60 text-sm leading-relaxed">{s.desc}</p>
              </motion.div>
            ))}
          </div>
          <div className="text-center mt-12">
            <Link
              to="/signup"
              className="inline-flex items-center gap-2 px-10 py-4 rounded-full bg-[#FF7A2F] text-white font-bold text-lg hover:bg-orange-500 transition-colors shadow-lg"
            >
              Start Free <ArrowRight size={20} />
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white border-t border-blue-light py-8">
        <div className="max-w-6xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Eye className="text-[#3979E8]" size={20} />
            <span className="font-bold text-navy">GazeAssist</span>
          </div>
          <p className="text-navy/50 text-sm">© 2024 GazeAssist. Empowering independence through technology.</p>
          <div className="flex gap-6 text-sm text-navy/50">
            <a href="#" className="hover:text-navy">Privacy</a>
            <a href="#" className="hover:text-navy">Terms</a>
            <a href="#" className="hover:text-navy">Contact</a>
          </div>
        </div>
      </footer>
    </div>
  )
}
