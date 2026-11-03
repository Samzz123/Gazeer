import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Eye, Camera, Target, UserPlus, CheckCircle, ArrowRight } from 'lucide-react'
import Button from '../components/Button'

const STEPS = [
  { label: 'Camera', icon: Camera },
  { label: 'Calibration', icon: Target },
  { label: 'Caregiver', icon: UserPlus },
  { label: 'Done', icon: CheckCircle },
]

interface CaregiverForm {
  name: string
  phone: string
  email: string
  relation: string
}

export default function CaregiverSetup() {
  const [step, setStep] = useState(0)
  const [form, setForm] = useState<CaregiverForm>({ name: '', phone: '', email: '', relation: '' })
  const [errors, setErrors] = useState<Partial<CaregiverForm>>({})
  const navigate = useNavigate()

  const next = () => {
    if (step === 2) {
      const e: Partial<CaregiverForm> = {}
      if (!form.name) e.name = 'Name is required'
      if (!form.phone) e.phone = 'Phone is required'
      if (Object.keys(e).length) { setErrors(e); return }
    }
    if (step < 3) setStep(s => s + 1)
    else navigate('/app/dashboard')
  }

  const set = (k: keyof CaregiverForm) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setForm(f => ({ ...f, [k]: e.target.value }))
    setErrors(prev => ({ ...prev, [k]: undefined }))
  }

  return (
    <div className="min-h-screen bg-bg flex items-center justify-center px-4 py-8">
      <div className="bg-white rounded-3xl shadow-card p-8 w-full max-w-lg">
        {/* Logo */}
        <div className="flex items-center gap-2 mb-8">
          <Eye className="text-[#3979E8]" size={24} />
          <span className="font-bold text-lg text-navy">GazeAssist Setup</span>
        </div>

        {/* Step indicators */}
        <div className="flex items-center gap-0 mb-8">
          {STEPS.map((s, i) => {
            const done = i < step
            const active = i === step
            return (
              <div key={s.label} className="flex items-center flex-1 last:flex-none">
                <div className="flex flex-col items-center">
                  <div className={`w-9 h-9 rounded-full flex items-center justify-center transition-all ${
                    done ? 'bg-green-500 text-white' : active ? 'bg-[#3979E8] text-white' : 'bg-gray-100 text-navy/40'
                  }`}>
                    {done ? <CheckCircle size={18} /> : <s.icon size={18} />}
                  </div>
                  <p className={`text-xs mt-1 font-medium ${active ? 'text-[#3979E8]' : 'text-navy/40'}`}>
                    {s.label}
                  </p>
                </div>
                {i < STEPS.length - 1 && (
                  <div className={`flex-1 h-0.5 mb-5 mx-1 rounded transition-colors ${done ? 'bg-green-400' : 'bg-gray-200'}`} />
                )}
              </div>
            )
          })}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.25 }}
          >
            {step === 0 && (
              <div className="text-center">
                <div className="w-24 h-24 rounded-full bg-blue-light flex items-center justify-center mx-auto mb-5">
                  <Camera size={40} className="text-[#3979E8]" />
                </div>
                <h2 className="text-xl font-bold text-navy mb-2">Camera Access</h2>
                <p className="text-navy/60 text-sm mb-6">
                  GazeAssist needs your camera for eye tracking. No video is stored — all processing happens locally in your browser.
                </p>
                <div className="bg-bg rounded-xl p-4 text-sm text-navy/70 text-left mb-6">
                  <p className="font-semibold text-navy mb-2">Privacy guarantee:</p>
                  <ul className="flex flex-col gap-1.5">
                    <li>✓ Camera feed never leaves your device</li>
                    <li>✓ No recordings saved</li>
                    <li>✓ Gaze data stays local</li>
                  </ul>
                </div>
                <div className="bg-green-50 border border-green-200 rounded-xl p-3 text-green-700 text-sm font-medium mb-4">
                  ✓ Camera permission granted (demo)
                </div>
              </div>
            )}

            {step === 1 && (
              <div className="text-center">
                <div className="w-24 h-24 rounded-full bg-orange-light flex items-center justify-center mx-auto mb-5">
                  <Target size={40} className="text-[#FF7A2F]" />
                </div>
                <h2 className="text-xl font-bold text-navy mb-2">Calibration Setup</h2>
                <p className="text-navy/60 text-sm mb-6">
                  You'll follow 9 dots on screen to teach GazeAssist how your eyes move. This takes about 30 seconds.
                </p>
                <div className="grid grid-cols-3 gap-3 max-w-32 mx-auto mb-6">
                  {Array.from({ length: 9 }).map((_, i) => (
                    <div key={i} className="w-8 h-8 rounded-full bg-[#3979E8] opacity-40" />
                  ))}
                </div>
                <p className="text-navy/50 text-xs">You can calibrate now or skip and do it from the dashboard.</p>
              </div>
            )}

            {step === 2 && (
              <div>
                <div className="text-center mb-6">
                  <div className="w-16 h-16 rounded-full bg-purple-50 flex items-center justify-center mx-auto mb-3">
                    <UserPlus size={28} className="text-purple-600" />
                  </div>
                  <h2 className="text-xl font-bold text-navy mb-1">Add a Caregiver</h2>
                  <p className="text-navy/60 text-sm">They'll receive your help alerts</p>
                </div>
                <div className="flex flex-col gap-4">
                  <div>
                    <input
                      type="text"
                      placeholder="Caregiver's full name"
                      value={form.name}
                      onChange={set('name')}
                      className="w-full bg-bg border-2 border-transparent rounded-xl px-4 py-3 text-navy text-sm focus:outline-none focus:border-[#3979E8] placeholder:text-navy/40"
                    />
                    {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
                  </div>
                  <div>
                    <input
                      type="tel"
                      placeholder="Phone number"
                      value={form.phone}
                      onChange={set('phone')}
                      className="w-full bg-bg border-2 border-transparent rounded-xl px-4 py-3 text-navy text-sm focus:outline-none focus:border-[#3979E8] placeholder:text-navy/40"
                    />
                    {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone}</p>}
                  </div>
                  <input
                    type="email"
                    placeholder="Email (optional)"
                    value={form.email}
                    onChange={set('email')}
                    className="w-full bg-bg border-2 border-transparent rounded-xl px-4 py-3 text-navy text-sm focus:outline-none focus:border-[#3979E8] placeholder:text-navy/40"
                  />
                  <select
                    value={form.relation}
                    onChange={set('relation')}
                    className="w-full bg-bg border-2 border-transparent rounded-xl px-4 py-3 text-navy text-sm focus:outline-none focus:border-[#3979E8]"
                  >
                    <option value="">Relationship (optional)</option>
                    <option>Family member</option>
                    <option>Professional carer</option>
                    <option>Friend</option>
                    <option>Physician</option>
                  </select>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="text-center">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 200 }}
                  className="w-24 h-24 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-5"
                >
                  <CheckCircle size={44} className="text-green-500" />
                </motion.div>
                <h2 className="text-2xl font-bold text-navy mb-2">You're all set! 🎉</h2>
                <p className="text-navy/60 mb-6">
                  GazeAssist is ready. Head to your dashboard to start using eye tracking.
                </p>
                <div className="bg-blue-light rounded-xl p-4 text-left mb-4">
                  <p className="text-sm font-semibold text-navy mb-2">Quick tips:</p>
                  <ul className="text-sm text-navy/70 flex flex-col gap-1">
                    <li>→ Calibrate from the dashboard for best accuracy</li>
                    <li>→ Use Communication Board to speak sentences</li>
                    <li>→ Press Help anytime to alert your caregiver</li>
                  </ul>
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        <div className="flex justify-between items-center mt-8">
          {step > 0 && step < 3 ? (
            <button onClick={() => setStep(s => s - 1)} className="text-navy/60 text-sm hover:text-navy">
              ← Back
            </button>
          ) : <div />}
          <Button onClick={next} size="lg" className="flex items-center gap-2">
            {step === 3 ? 'Go to Dashboard' : 'Continue'} <ArrowRight size={18} />
          </Button>
        </div>
      </div>
    </div>
  )
}
