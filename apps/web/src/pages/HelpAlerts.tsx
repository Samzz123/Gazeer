import { useState } from 'react'
import { motion } from 'framer-motion'
import { Bell, Phone, MessageSquare, Clock, CheckCircle, AlertTriangle } from 'lucide-react'
import PageHeader from '../components/PageHeader'
import Modal from '../components/Modal'
import Button from '../components/Button'

const mockAlerts = [
  { id: 1, time: '10:32 AM', message: 'Help alert sent to Sarah (Caregiver)', type: 'help' as const },
  { id: 2, time: '09:15 AM', message: 'Eye tracking session started', type: 'info' as const },
  { id: 3, time: 'Yesterday', message: 'Help alert sent to Sarah (Caregiver)', type: 'help' as const },
  { id: 4, time: 'Yesterday', message: 'Calibration completed — 96% accuracy', type: 'info' as const },
]

const caregivers = [
  { name: 'Sarah Johnson', relation: 'Primary Caregiver', phone: '+1 555-0101', avatar: 'SJ' },
  { name: 'Dr. Michael Lee', relation: 'Physician', phone: '+1 555-0202', avatar: 'ML' },
]

export default function HelpAlerts() {
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [sentOpen, setSentOpen] = useState(false)
  const [alerts, setAlerts] = useState(mockAlerts)

  const sendHelp = () => {
    setConfirmOpen(false)
    setSentOpen(true)
    setAlerts(prev => [{
      id: Date.now(),
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      message: 'Help alert sent to Sarah (Caregiver)',
      type: 'help',
    }, ...prev])
  }

  return (
    <div>
      <PageHeader title="Help & Alerts" subtitle="Send an alert to your caregiver instantly" />

      {/* Big help button */}
      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.97 }}
        onClick={() => setConfirmOpen(true)}
        className="w-full bg-red-500 hover:bg-red-600 text-white rounded-3xl py-10 flex flex-col items-center gap-3 shadow-lg transition-colors mb-8"
      >
        <Bell size={48} />
        <span className="text-3xl font-extrabold">HELP</span>
        <span className="text-white/80 text-sm">Tap to alert your caregiver</span>
      </motion.button>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Caregivers */}
        <div className="bg-white rounded-2xl shadow-card p-6">
          <h3 className="font-bold text-navy mb-4">Caregiver Contacts</h3>
          <div className="flex flex-col gap-3">
            {caregivers.map(c => (
              <div key={c.name} className="flex items-center gap-4 p-3 bg-bg rounded-xl">
                <div className="w-12 h-12 rounded-full bg-[#3979E8] flex items-center justify-center text-white font-bold text-sm">
                  {c.avatar}
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-navy text-sm">{c.name}</p>
                  <p className="text-navy/50 text-xs">{c.relation}</p>
                </div>
                <div className="flex gap-2">
                  <a href={`tel:${c.phone}`} className="p-2 rounded-xl bg-blue-light text-[#3979E8] hover:bg-[#3979E8] hover:text-white transition-colors">
                    <Phone size={16} />
                  </a>
                  <button className="p-2 rounded-xl bg-orange-light text-[#FF7A2F] hover:bg-[#FF7A2F] hover:text-white transition-colors">
                    <MessageSquare size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Alert history */}
        <div className="bg-white rounded-2xl shadow-card p-6">
          <h3 className="font-bold text-navy mb-4">Recent Alerts</h3>
          <div className="flex flex-col gap-3">
            {alerts.map(a => (
              <div key={a.id} className="flex items-start gap-3 p-3 bg-bg rounded-xl">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                  a.type === 'help' ? 'bg-red-100 text-red-500' : 'bg-blue-light text-[#3979E8]'
                }`}>
                  {a.type === 'help' ? <AlertTriangle size={14} /> : <CheckCircle size={14} />}
                </div>
                <div className="flex-1">
                  <p className="text-navy text-sm">{a.message}</p>
                  <div className="flex items-center gap-1 mt-1 text-navy/50 text-xs">
                    <Clock size={10} /> {a.time}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Confirm modal */}
      <Modal open={confirmOpen} onClose={() => setConfirmOpen(false)} title="Send Help Alert?">
        <div className="text-center">
          <div className="w-20 h-20 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-4">
            <Bell size={36} className="text-red-500" />
          </div>
          <p className="text-navy/70 mb-6">
            This will send an alert to <strong>Sarah Johnson</strong> and all your registered caregivers immediately.
          </p>
          <div className="flex gap-3">
            <Button variant="outline" onClick={() => setConfirmOpen(false)} fullWidth>Cancel</Button>
            <Button variant="danger" onClick={sendHelp} fullWidth>Yes, Send Alert</Button>
          </div>
        </div>
      </Modal>

      {/* Sent confirmation */}
      <Modal open={sentOpen} onClose={() => setSentOpen(false)} title="Alert Sent!">
        <div className="text-center">
          <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
            <CheckCircle size={36} className="text-green-500" />
          </div>
          <p className="text-navy/70 mb-6">
            Your caregivers have been notified. Help is on the way.
          </p>
          <Button onClick={() => setSentOpen(false)} fullWidth>OK</Button>
        </div>
      </Modal>
    </div>
  )
}
