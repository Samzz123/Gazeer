import { motion } from 'framer-motion'
import type { ButtonHTMLAttributes, ReactNode } from 'react'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger'
  size?: 'sm' | 'md' | 'lg'
  children: ReactNode
  fullWidth?: boolean
}

const variants = {
  primary: 'bg-[#FF7A2F] hover:bg-orange-500 text-white shadow-sm',
  secondary: 'bg-[#3979E8] hover:bg-blue-600 text-white shadow-sm',
  outline: 'border-2 border-navy/20 text-navy hover:border-navy/40 bg-white',
  ghost: 'text-navy/70 hover:text-navy hover:bg-blue-light',
  danger: 'bg-red-500 hover:bg-red-600 text-white shadow-sm',
}

const sizes = {
  sm: 'px-4 py-2 text-sm',
  md: 'px-6 py-2.5 text-sm',
  lg: 'px-8 py-3.5 text-base',
}

export default function Button({
  variant = 'primary',
  size = 'md',
  children,
  fullWidth = false,
  className = '',
  ...props
}: ButtonProps) {
  return (
    <motion.button
      whileTap={{ scale: 0.97 }}
      className={`
        inline-flex items-center justify-center gap-2 rounded-full font-semibold
        transition-all focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#3979E8]
        disabled:opacity-50 disabled:cursor-not-allowed
        ${variants[variant]} ${sizes[size]} ${fullWidth ? 'w-full' : ''} ${className}
      `}
      {...(props as any)}
    >
      {children}
    </motion.button>
  )
}
