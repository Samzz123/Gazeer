import { useState } from 'react'
import { Volume2, Trash2, Delete } from 'lucide-react'
import PageHeader from '../components/PageHeader'
import CommunicationCard from '../components/CommunicationCard'
import Button from '../components/Button'

const CATEGORIES = ['Common', 'Needs', 'Feelings', 'People', 'Daily Life']

const CARDS: Record<string, { label: string; emoji: string; bg: string; border: string }[]> = {
  Common: [
    { label: 'I want', emoji: '🙋', bg: '#FFF0E6', border: '#FF7A2F' },
    { label: 'I need', emoji: '❤️', bg: '#FFF0E6', border: '#FF7A2F' },
    { label: 'I am', emoji: '🧑', bg: '#EAF2FF', border: '#3979E8' },
    { label: 'Food', emoji: '🍲', bg: '#FFF8E1', border: '#FFC107' },
    { label: 'Water', emoji: '💧', bg: '#EAF2FF', border: '#3979E8' },
    { label: 'Help', emoji: '🆘', bg: '#FFE8E8', border: '#F44336' },
    { label: 'Yes', emoji: '✅', bg: '#E8F5E9', border: '#4CAF50' },
    { label: 'No', emoji: '❌', bg: '#FFE8E8', border: '#F44336' },
  ],
  Needs: [
    { label: 'Toilet', emoji: '🚽', bg: '#EAF2FF', border: '#3979E8' },
    { label: 'Medicine', emoji: '💊', bg: '#E8F5E9', border: '#4CAF50' },
    { label: 'Sleep', emoji: '😴', bg: '#F3E5F5', border: '#9C27B0' },
    { label: 'Warmth', emoji: '🔥', bg: '#FFF0E6', border: '#FF7A2F' },
    { label: 'Quiet', emoji: '🤫', bg: '#EAF2FF', border: '#3979E8' },
    { label: 'Outside', emoji: '🌳', bg: '#E8F5E9', border: '#4CAF50' },
    { label: 'Sit Up', emoji: '🪑', bg: '#FFF8E1', border: '#FFC107' },
    { label: 'Lie Down', emoji: '🛏️', bg: '#F3E5F5', border: '#9C27B0' },
  ],
  Feelings: [
    { label: 'Happy', emoji: '😊', bg: '#FFF8E1', border: '#FFC107' },
    { label: 'Sad', emoji: '😢', bg: '#EAF2FF', border: '#3979E8' },
    { label: 'Pain', emoji: '😣', bg: '#FFE8E8', border: '#F44336' },
    { label: 'Tired', emoji: '😴', bg: '#F3E5F5', border: '#9C27B0' },
    { label: 'Anxious', emoji: '😰', bg: '#FFF0E6', border: '#FF7A2F' },
    { label: 'Good', emoji: '👍', bg: '#E8F5E9', border: '#4CAF50' },
    { label: 'Excited', emoji: '🎉', bg: '#FFF8E1', border: '#FFC107' },
    { label: 'Angry', emoji: '😠', bg: '#FFE8E8', border: '#F44336' },
  ],
  People: [
    { label: 'Mum', emoji: '👩', bg: '#FFF0E6', border: '#FF7A2F' },
    { label: 'Dad', emoji: '👨', bg: '#EAF2FF', border: '#3979E8' },
    { label: 'Doctor', emoji: '👨‍⚕️', bg: '#E8F5E9', border: '#4CAF50' },
    { label: 'Nurse', emoji: '👩‍⚕️', bg: '#F3E5F5', border: '#9C27B0' },
    { label: 'Friend', emoji: '🤝', bg: '#FFF8E1', border: '#FFC107' },
    { label: 'Me', emoji: '🙋', bg: '#EAF2FF', border: '#3979E8' },
    { label: 'Carer', emoji: '🫂', bg: '#FFF0E6', border: '#FF7A2F' },
    { label: 'Family', emoji: '👨‍👩‍👧', bg: '#E8F5E9', border: '#4CAF50' },
  ],
  'Daily Life': [
    { label: 'TV', emoji: '📺', bg: '#EAF2FF', border: '#3979E8' },
    { label: 'Music', emoji: '🎵', bg: '#F3E5F5', border: '#9C27B0' },
    { label: 'Book', emoji: '📖', bg: '#FFF8E1', border: '#FFC107' },
    { label: 'Phone', emoji: '📱', bg: '#E8F5E9', border: '#4CAF50' },
    { label: 'Bath', emoji: '🛁', bg: '#EAF2FF', border: '#3979E8' },
    { label: 'Eat', emoji: '🍽️', bg: '#FFF0E6', border: '#FF7A2F' },
    { label: 'Drink', emoji: '🥤', bg: '#EAF2FF', border: '#3979E8' },
    { label: 'Game', emoji: '🎮', bg: '#F3E5F5', border: '#9C27B0' },
  ],
}

export default function CommunicationBoard() {
  const [category, setCategory] = useState('Common')
  const [sentence, setSentence] = useState<string[]>([])

  const addWord = (word: string) => setSentence(s => [...s, word])
  const clear = () => setSentence([])
  const deleteLast = () => setSentence(s => s.slice(0, -1))

  const speak = () => {
    if (!sentence.length) return
    const text = sentence.join(' ')
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel()
      const u = new SpeechSynthesisUtterance(text)
      u.rate = 0.9
      window.speechSynthesis.speak(u)
    }
  }

  return (
    <div>
      <PageHeader title="Communication Board" subtitle="Build a sentence and speak it aloud" />

      {/* Category tabs */}
      <div className="flex gap-2 flex-wrap mb-6">
        {CATEGORIES.map(c => (
          <button
            key={c}
            onClick={() => setCategory(c)}
            className={`px-5 py-2 rounded-full text-sm font-semibold transition-all ${
              category === c
                ? 'bg-[#FF7A2F] text-white shadow-sm'
                : 'bg-white text-navy/70 hover:text-navy border border-gray-200'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {/* Cards grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
        {CARDS[category].map(card => (
          <CommunicationCard
            key={card.label}
            label={card.label}
            emoji={card.emoji}
            bgColor={card.bg}
            borderColor={card.border}
            onClick={() => addWord(card.label)}
          />
        ))}
      </div>

      {/* Sentence builder */}
      <div className="bg-white rounded-2xl shadow-card p-4 flex items-center gap-3">
        <div className="flex-1 min-h-12 bg-bg rounded-xl px-4 py-3 text-navy font-medium flex items-center flex-wrap gap-1">
          {sentence.length === 0 ? (
            <span className="text-navy/40 text-sm">Tap cards to build a sentence…</span>
          ) : (
            sentence.map((w, i) => (
              <span key={i} className="bg-blue-light text-[#3979E8] px-2 py-0.5 rounded-lg text-sm font-semibold">
                {w}
              </span>
            ))
          )}
        </div>
        <button
          onClick={speak}
          disabled={!sentence.length}
          className="w-11 h-11 rounded-full bg-[#FF7A2F] flex items-center justify-center text-white hover:bg-orange-500 transition-colors disabled:opacity-40"
          aria-label="Speak sentence"
        >
          <Volume2 size={18} />
        </button>
      </div>

      {/* Action buttons */}
      <div className="flex gap-3 mt-4">
        <Button variant="outline" onClick={clear} className="flex items-center gap-2">
          <Trash2 size={16} /> Clear
        </Button>
        <Button variant="outline" onClick={deleteLast} className="flex items-center gap-2">
          <Delete size={16} /> Delete Last
        </Button>
        <Button onClick={speak} disabled={!sentence.length} className="ml-auto flex items-center gap-2">
          <Volume2 size={16} /> Speak
        </Button>
      </div>
    </div>
  )
}
