import { motion } from 'framer-motion'
import { useDwellTarget } from '../gaze/useDwellTarget'

interface CommunicationCardProps {
  label: string
  emoji: string
  bgColor?: string
  borderColor?: string
  onClick?: () => void
}

export default function CommunicationCard({
  label,
  emoji,
  bgColor = '#EAF2FF',
  borderColor = '#3979E8',
  onClick,
}: CommunicationCardProps) {
  const ref = useDwellTarget<HTMLButtonElement>(`communication-${label}`, () => onClick?.())
  return (
    <motion.button
      ref={ref}
      whileHover={{ scale: 1.04 }}
      whileTap={{ scale: 0.97 }}
      onClick={onClick}
      className="flex flex-col items-center justify-center gap-2 p-4 rounded-2xl shadow-sm border-2 transition-all focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#3979E8]"
      style={{ backgroundColor: bgColor, borderColor }}
    >
      <span className="text-3xl leading-none">{emoji}</span>
      <span className="text-sm font-semibold text-navy">{label}</span>
    </motion.button>
  )
}
