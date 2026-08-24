import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Logo } from '@/components/ui/Logo'

interface AuthLayoutProps {
  title: string
  subtitle: string
  children: ReactNode
  footer: ReactNode
}

const steps = [
  { number: 1, label: 'Acesse sua conta' },
  { number: 2, label: 'Veja seus chamados' },
  { number: 3, label: 'Acompanhe o SLA' },
]

export function AuthLayout({ title, subtitle, children, footer }: AuthLayoutProps) {
  return (
    <div className="min-h-screen flex bg-nex-surface-solid">
      <div className="hidden lg:flex flex-1 relative items-end p-12 overflow-hidden bg-nex-dark">
        <div className="pointer-events-none absolute -top-24 -left-24 w-96 h-96 rounded-full bg-nex-yellow/20 blur-3xl" />
        <div className="pointer-events-none absolute bottom-0 right-0 w-72 h-72 rounded-full bg-nex-yellow/10 blur-3xl" />

        <Link to="/" className="absolute top-12 left-12 inline-flex">
          <Logo className="justify-center" inverted />
        </Link>

        <div className="relative z-10 max-w-sm">
          <h2 className="font-display text-3xl font-bold text-white leading-tight">
            Comece agora <span className="text-nex-yellow">com a gente</span>
          </h2>
          <p className="text-gray-400 mt-3 text-sm leading-relaxed">
            Centralize, acompanhe e resolva solicitações com uma plataforma moderna, rápida e segura.
          </p>
          <div className="mt-8 grid grid-cols-3 gap-3">
            {steps.map((step) => (
              <div
                key={step.number}
                className="rounded-xl bg-white/5 border border-white/10 backdrop-blur-sm px-3 py-4"
              >
                <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-nex-yellow text-nex-dark text-xs font-bold">
                  {step.number}
                </span>
                <p className="text-xs text-gray-200 mt-3 leading-snug">{step.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="flex-1 lg:flex-[0.6] flex items-center justify-center px-6 py-12 bg-nex-surface-solid">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-sm"
        >
          <div className="lg:hidden text-center mb-8">
            <Link to="/" className="inline-flex">
              <Logo className="justify-center" />
            </Link>
          </div>

          <h1 className="font-display text-2xl font-bold text-nex-text">{title}</h1>
          <p className="text-sm text-nex-muted mt-2 mb-6">{subtitle}</p>
          {children}

          <div className="text-center mt-6 text-sm text-nex-muted">{footer}</div>
        </motion.div>
      </div>
    </div>
  )
}