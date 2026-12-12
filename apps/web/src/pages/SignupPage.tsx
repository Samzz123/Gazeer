import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Eye, EyeOff, Mail, Lock, User } from 'lucide-react'
import Button from '../components/Button'

export default function SignupPage() {
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [showPw, setShowPw] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm(f => ({ ...f, [k]: e.target.value }))

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.name || !form.email || !form.password) { setError('Please fill in all fields.'); return }
    if (!form.email.includes('@')) { setError('Enter a valid email.'); return }
    if (form.password.length < 6) { setError('Password must be at least 6 characters.'); return }
    navigate('/caregiver-setup')
  }

  return (
    <div className="min-h-screen bg-bg flex items-center justify-center px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-3xl shadow-card p-8 w-full max-w-md"
      >
        <Link to="/" className="flex items-center gap-2 mb-8">
          <Eye className="text-[#3979E8]" size={24} />
          <span className="font-bold text-lg text-navy">GazeAssist</span>
        </Link>

        <h1 className="text-2xl font-bold text-navy mb-1">Create your account</h1>
        <p className="text-navy/60 text-sm mb-6">Start your journey with hands-free control</p>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl px-4 py-3 mb-5">
            {error}
          </div>
        )}

        <button className="w-full flex items-center justify-center gap-3 border-2 border-gray-200 rounded-xl py-3 mb-5 text-navy font-medium hover:bg-gray-50 transition-colors">
          <svg width="20" height="20" viewBox="0 0 48 48">
            <path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3C33.7 32.6 29.3 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.1 7.9 3l5.7-5.7C34.5 6.5 29.6 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.7-.4-3.9z" />
            <path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.5 16.1 19 13 24 13c3.1 0 5.8 1.1 7.9 3l5.7-5.7C34.5 6.5 29.6 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
            <path fill="#4CAF50" d="M24 44c5.2 0 9.9-1.9 13.5-5.1l-6.2-5.2C29.3 35.2 26.8 36 24 36c-5.3 0-9.7-3.4-11.3-8H6.3C9.7 35.7 16.3 44 24 44z" />
            <path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3c-.8 2.2-2.2 4.1-4 5.4l.1-.1 6.2 5.2C37.1 38.3 44 33 44 24c0-1.3-.1-2.7-.4-3.9z" />
          </svg>
          Sign up with Google
        </button>

        <div className="flex items-center gap-3 mb-5">
          <div className="flex-1 h-px bg-gray-200" />
          <span className="text-navy/40 text-sm">or</span>
          <div className="flex-1 h-px bg-gray-200" />
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="relative">
            <User size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-navy/40" />
            <input
              type="text"
              placeholder="Full name"
              value={form.name}
              onChange={set('name')}
              className="w-full bg-bg border-2 border-transparent rounded-xl pl-10 pr-4 py-3 text-navy text-sm focus:outline-none focus:border-[#3979E8] transition-colors placeholder:text-navy/40"
            />
          </div>
          <div className="relative">
            <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-navy/40" />
            <input
              type="email"
              placeholder="Email address"
              value={form.email}
              onChange={set('email')}
              className="w-full bg-bg border-2 border-transparent rounded-xl pl-10 pr-4 py-3 text-navy text-sm focus:outline-none focus:border-[#3979E8] transition-colors placeholder:text-navy/40"
            />
          </div>
          <div className="relative">
            <Lock size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-navy/40" />
            <input
              type={showPw ? 'text' : 'password'}
              placeholder="Create password"
              value={form.password}
              onChange={set('password')}
              className="w-full bg-bg border-2 border-transparent rounded-xl pl-10 pr-10 py-3 text-navy text-sm focus:outline-none focus:border-[#3979E8] transition-colors placeholder:text-navy/40"
            />
            <button
              type="button"
              onClick={() => setShowPw(!showPw)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-navy/40 hover:text-navy"
            >
              {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
          <Button type="submit" fullWidth size="lg">Create Account</Button>
        </form>

        <p className="text-center text-sm text-navy/60 mt-6">
          Already have an account?{' '}
          <Link to="/login" className="text-[#3979E8] font-semibold hover:underline">Sign in</Link>
        </p>
      </motion.div>
    </div>
  )
}
