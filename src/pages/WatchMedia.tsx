import { useState } from 'react'
import { Play, Pause, SkipBack, SkipForward, Volume2, VolumeX, Maximize, ChevronLeft, ChevronRight } from 'lucide-react'
import PageHeader from '../components/PageHeader'

const mockVideos = [
  { id: 1, title: 'Nature Documentary', duration: '45:22', thumb: '🌿' },
  { id: 2, title: 'Cooking Show', duration: '28:10', thumb: '🍳' },
  { id: 3, title: 'Travel Vlog', duration: '15:44', thumb: '✈️' },
]

export default function WatchMedia() {
  const [playing, setPlaying] = useState(false)
  const [volume, setVolume] = useState(70)
  const [muted, setMuted] = useState(false)
  const [progress, setProgress] = useState(35)
  const [selected, setSelected] = useState(0)

  const skip = (s: number) => setProgress(p => Math.max(0, Math.min(100, p + s)))

  return (
    <div>
      <PageHeader title="Watch & Media" subtitle="Open your favourite content" />

      {/* Launch cards */}
      <div className="grid grid-cols-2 gap-4 mb-8">
        <a
          href="https://youtube.com"
          target="_blank"
          rel="noopener noreferrer"
          className="bg-black rounded-2xl h-28 flex items-center justify-center shadow-card hover:scale-105 transition-transform"
        >
          <svg viewBox="0 0 200 50" width="160" height="40">
            <rect x="0" y="0" width="200" height="50" fill="transparent" />
            <circle cx="25" cy="25" r="20" fill="#FF0000" />
            <polygon points="20,18 35,25 20,32" fill="white" />
            <text x="55" y="36" fontFamily="sans-serif" fontSize="24" fontWeight="bold" fill="white">YouTube</text>
          </svg>
        </a>
        <a
          href="https://netflix.com"
          target="_blank"
          rel="noopener noreferrer"
          className="bg-black rounded-2xl h-28 flex items-center justify-center shadow-card hover:scale-105 transition-transform"
        >
          <svg viewBox="0 0 200 50" width="160" height="40">
            <text x="10" y="40" fontFamily="sans-serif" fontSize="40" fontWeight="900" fill="#E50914">N</text>
            <text x="40" y="40" fontFamily="sans-serif" fontSize="28" fontWeight="bold" fill="white">NETFLIX</text>
          </svg>
        </a>
      </div>

      {/* Video list */}
      <div className="bg-white rounded-2xl shadow-card p-5 mb-6">
        <h3 className="font-bold text-navy mb-4">Recent Videos</h3>
        <div className="flex flex-col gap-3">
          {mockVideos.map((v, i) => (
            <button
              key={v.id}
              onClick={() => { setSelected(i); setPlaying(false); setProgress(0) }}
              className={`flex items-center gap-4 p-3 rounded-xl transition-all text-left ${
                selected === i ? 'bg-blue-light' : 'hover:bg-bg'
              }`}
            >
              <div className="w-14 h-14 rounded-xl bg-bg flex items-center justify-center text-2xl">{v.thumb}</div>
              <div>
                <p className={`font-semibold text-sm ${selected === i ? 'text-[#3979E8]' : 'text-navy'}`}>{v.title}</p>
                <p className="text-navy/50 text-xs mt-0.5">{v.duration}</p>
              </div>
              {selected === i && playing && (
                <span className="ml-auto text-xs bg-[#3979E8] text-white px-2 py-0.5 rounded-full">Playing</span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Player */}
      <div className="bg-white rounded-2xl shadow-card p-6">
        {/* Mock screen */}
        <div className="bg-navy rounded-xl aspect-video flex items-center justify-center mb-6 relative overflow-hidden">
          <div className="text-6xl">{mockVideos[selected].thumb}</div>
          <div className="absolute bottom-4 left-4 bg-black/50 rounded-lg px-3 py-1.5">
            <p className="text-white text-sm font-medium">{mockVideos[selected].title}</p>
          </div>
          {!playing && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/20">
              <button
                onClick={() => setPlaying(true)}
                className="w-16 h-16 rounded-full bg-white/90 flex items-center justify-center hover:bg-white transition-colors shadow-lg"
              >
                <Play size={24} className="text-navy ml-1" />
              </button>
            </div>
          )}
        </div>

        {/* Progress bar */}
        <div className="mb-5">
          <div className="relative h-2 bg-gray-100 rounded-full cursor-pointer" onClick={e => {
            const rect = e.currentTarget.getBoundingClientRect()
            setProgress(Math.round(((e.clientX - rect.left) / rect.width) * 100))
          }}>
            <div className="h-2 bg-[#3979E8] rounded-full" style={{ width: `${progress}%` }} />
            <div className="absolute top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-white border-2 border-[#3979E8] shadow"
              style={{ left: `calc(${progress}% - 6px)` }} />
          </div>
          <div className="flex justify-between text-xs text-navy/40 mt-1.5">
            <span>{Math.floor(progress * 0.45 / 100 * 60).toString().padStart(2,'0')}:{Math.floor(progress * 0.45 / 100 * 60 % 1 * 60).toString().padStart(2,'0')}</span>
            <span>45:22</span>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center justify-center gap-4 flex-wrap">
          <button onClick={() => skip(-10)} className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl border-2 border-gray-200 text-navy font-medium text-sm hover:bg-bg transition-colors">
            <ChevronLeft size={16} />-10s
          </button>

          <button
            onClick={() => setPlaying(!playing)}
            className="flex items-center gap-2 px-6 py-3 rounded-full border-2 border-[#3979E8] text-[#3979E8] font-bold hover:bg-blue-light transition-colors"
          >
            {playing ? <Pause size={20} /> : <Play size={20} />}
            {playing ? 'Pause' : 'Play'}
          </button>

          <button onClick={() => skip(10)} className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl border-2 border-gray-200 text-navy font-medium text-sm hover:bg-bg transition-colors">
            +10s<ChevronRight size={16} />
          </button>

          <div className="flex items-center gap-2">
            <button onClick={() => setMuted(!muted)} className="p-2.5 rounded-xl border-2 border-gray-200 text-navy hover:bg-bg transition-colors">
              {muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
            </button>
            <input
              type="range" min={0} max={100} value={muted ? 0 : volume}
              onChange={e => { setVolume(Number(e.target.value)); setMuted(false) }}
              className="w-20 accent-[#3979E8]"
            />
          </div>

          <button className="p-2.5 rounded-xl border-2 border-gray-200 text-navy hover:bg-bg transition-colors">
            <Maximize size={18} />
          </button>
        </div>
      </div>
    </div>
  )
}
