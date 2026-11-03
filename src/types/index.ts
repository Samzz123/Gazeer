export interface NavItem {
  label: string
  path: string
  icon?: string
}

export interface FeatureCard {
  icon: string
  title: string
  description: string
  color: string
  bgColor: string
  path: string
}

export interface CommunicationCard {
  id: string
  label: string
  emoji: string
  color: string
  bgColor: string
  category: string
}

export interface AlertItem {
  id: string
  time: string
  message: string
  type: 'help' | 'info' | 'warning'
}

export interface Settings {
  dwellDuration: number
  highContrast: boolean
  largeButtons: boolean
  soundEnabled: boolean
  speechRate: number
  speechPitch: number
  cursorVisible: boolean
}
