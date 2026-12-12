import { useNavigate } from 'react-router-dom'
import { Sliders, Eye, Volume2, MessageSquare, Target, Moon } from 'lucide-react'
import PageHeader from '../components/PageHeader'
import Toggle from '../components/Toggle'
import Slider from '../components/Slider'
import Button from '../components/Button'
import { useSettings } from '../context/SettingsContext'

export default function SettingsPage() {
  const { settings, updateSetting } = useSettings()
  const navigate = useNavigate()

  return (
    <div>
      <PageHeader title="Settings" subtitle="Personalise GazeAssist for your needs" back={false} />

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Eye Tracking */}
        <div className="bg-white rounded-2xl shadow-card p-6">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-10 h-10 rounded-xl bg-blue-light flex items-center justify-center">
              <Eye size={20} className="text-[#3979E8]" />
            </div>
            <h3 className="font-bold text-navy">Eye Tracking</h3>
          </div>

          <div className="flex flex-col gap-5">
            <Slider
              label="Dwell Duration"
              value={settings.dwellDuration}
              min={500}
              max={3000}
              step={100}
              onChange={v => updateSetting('dwellDuration', v)}
              displayValue={`${(settings.dwellDuration / 1000).toFixed(1)}s`}
            />
            <Toggle
              label="Show cursor"
              description="Display the gaze cursor on screen"
              checked={settings.cursorVisible}
              onChange={v => updateSetting('cursorVisible', v)}
            />
            <Button variant="outline" onClick={() => navigate('/app/calibration')}>
              <Target size={16} /> Recalibrate
            </Button>
          </div>
        </div>

        {/* Accessibility */}
        <div className="bg-white rounded-2xl shadow-card p-6">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-10 h-10 rounded-xl bg-purple-50 flex items-center justify-center">
              <Moon size={20} className="text-purple-600" />
            </div>
            <h3 className="font-bold text-navy">Accessibility</h3>
          </div>

          <div className="flex flex-col gap-5">
            <Toggle
              label="High contrast"
              description="Stronger colour contrast for visibility"
              checked={settings.highContrast}
              onChange={v => updateSetting('highContrast', v)}
            />
            <Toggle
              label="Large button mode"
              description="Bigger tap targets throughout the app"
              checked={settings.largeButtons}
              onChange={v => updateSetting('largeButtons', v)}
            />
          </div>
        </div>

        {/* Sound */}
        <div className="bg-white rounded-2xl shadow-card p-6">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-10 h-10 rounded-xl bg-orange-light flex items-center justify-center">
              <Volume2 size={20} className="text-[#FF7A2F]" />
            </div>
            <h3 className="font-bold text-navy">Sound</h3>
          </div>

          <div className="flex flex-col gap-5">
            <Toggle
              label="Sound effects"
              description="Play sounds on interactions"
              checked={settings.soundEnabled}
              onChange={v => updateSetting('soundEnabled', v)}
            />
          </div>
        </div>

        {/* Speech */}
        <div className="bg-white rounded-2xl shadow-card p-6">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-10 h-10 rounded-xl bg-green-50 flex items-center justify-center">
              <MessageSquare size={20} className="text-green-600" />
            </div>
            <h3 className="font-bold text-navy">Speech</h3>
          </div>

          <div className="flex flex-col gap-5">
            <Slider
              label="Speech rate"
              value={settings.speechRate}
              min={0.5}
              max={2}
              step={0.1}
              onChange={v => updateSetting('speechRate', v)}
              displayValue={`${settings.speechRate.toFixed(1)}×`}
            />
            <Slider
              label="Speech pitch"
              value={settings.speechPitch}
              min={0.5}
              max={2}
              step={0.1}
              onChange={v => updateSetting('speechPitch', v)}
              displayValue={`${settings.speechPitch.toFixed(1)}`}
            />
            <Button
              variant="outline"
              onClick={() => {
                if ('speechSynthesis' in window) {
                  const u = new SpeechSynthesisUtterance('Hello! This is a test of the speech system.')
                  u.rate = settings.speechRate
                  u.pitch = settings.speechPitch
                  window.speechSynthesis.speak(u)
                }
              }}
            >
              <Volume2 size={16} /> Test Speech
            </Button>
          </div>
        </div>

        {/* Advanced */}
        <div className="bg-white rounded-2xl shadow-card p-6 lg:col-span-2">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center">
              <Sliders size={20} className="text-navy" />
            </div>
            <h3 className="font-bold text-navy">Data & Reset</h3>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button
              variant="outline"
              onClick={() => {
                localStorage.removeItem('gazeassist-settings')
                window.location.reload()
              }}
            >
              Reset all settings
            </Button>
            <Button variant="ghost" onClick={() => navigate('/')}>
              Back to home
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
