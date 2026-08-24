import { motion } from 'framer-motion'
import { TrendingDown, TrendingUp, type LucideIcon } from 'lucide-react'

interface StatCardProps {
  title: string
  value: string | number
  icon: LucideIcon
  accent?: string
  subtitle?: string
  growth?: number
  alert?: boolean
  delay?: number
  dark?: boolean
}

export function StatCard({
  title,
  value,
  icon: Icon,
  accent = '#8b5cf6',
  subtitle,
  growth,
  alert,
  delay = 0,
  dark = false,
}: StatCardProps) {
  const positive = (growth ?? 0) >= 0

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay }}
      whileHover={{ y: -4 }}
      className={`relative overflow-hidden rounded-2xl border p-5 ${
        dark
          ? 'border-transparent bg-nex-dark text-white'
          : 'border-[var(--color-nex-card-border)] bg-[var(--color-nex-card)] backdrop-blur-xl'
      }`}
    >
      <div
        className="absolute -top-16 -right-16 w-40 h-40 rounded-full blur-3xl opacity-20 pointer-events-none"
        style={{ backgroundColor: dark ? '#F5C518' : accent }}
      />

      <div className="relative flex items-start justify-between">
        <div>
          <p className={`text-xs font-medium ${dark ? 'text-gray-400' : 'text-gray-400'}`}>{title}</p>
          <p className={`font-display text-3xl font-bold mt-1.5 ${dark ? 'text-white' : 'text-nex-text'}`}>{value}</p>
        </div>
        <div
          className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${dark ? 'bg-nex-yellow/15 text-nex-yellow' : ''}`}
          style={dark ? undefined : { backgroundColor: `${accent}22`, color: accent }}
        >
          <Icon size={20} />
        </div>
      </div>

      {(growth !== undefined || subtitle) && (
        <div className="relative flex items-center gap-2 mt-3">
          {growth !== undefined && (
            <span
              className={`inline-flex items-center gap-1 text-xs font-medium ${
                dark ? 'text-nex-yellow' : positive ? 'text-nex-success' : 'text-nex-error'
              }`}
            >
              {positive ? <TrendingUp size={13} /> : <TrendingDown size={13} />}
              {positive ? '+' : ''}
              {growth}%
            </span>
          )}
          {subtitle && (
            <span
              className={`text-xs ${dark ? 'text-gray-400' : alert ? 'text-nex-error font-medium' : 'text-gray-500'}`}
            >
              {subtitle}
            </span>
          )}
        </div>
      )}
    </motion.div>
  )
}