import type { Ticket } from '@/types'

export const seedTickets: Ticket[] = [
  {
    id: 2458,
    title: 'Erro ao acessar o sistema',
    description: 'Usuário não consegue fazer login no portal.',
    status: 'em_andamento',
    priority: 'alta',
    category: 'Suporte Técnico',
    assignee: 'Ana Costa',
    createdAt: '2026-08-17T08:00:00',
    updatedAt: '2026-08-17T09:30:00',
  },
]
