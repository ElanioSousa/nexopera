import type { ReactNode } from 'react'

type BadgeVariant = 'novo' | 'em_andamento' | 'aguardando' | 'resolvido' | 'fechado' | 'alta' | 'media' | 'baixa'

interface BadgeProps {
  variant: BadgeVariant
  children: ReactNode
}

const variantClasses: Record<BadgeVariant, string> = {
  novo: 'bg-yellow-100 text-yellow-800',
  em_andamento: 'bg-blue-100 text-blue-800',
  aguardando: 'bg-purple-100 text-purple-800',
  resolvido: 'bg-green-100 text-green-800',
  fechado: 'bg-gray-100 text-gray-600',
  alta: 'bg-red-100 text-red-700',
  media: 'bg-yellow-100 text-yellow-800',
  baixa: 'bg-green-100 text-green-700',
}

export function Badge({ variant, children }: BadgeProps) {
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${variantClasses[variant]}`}>
      {children}
    </span>
  )
}
