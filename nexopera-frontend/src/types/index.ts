export type TicketStatus = 'novo' | 'em_andamento' | 'aguardando' | 'resolvido' | 'fechado'
export type TicketPriority = 'alta' | 'media' | 'baixa'

export interface Ticket {
  id: number
  title: string
  description: string
  status: TicketStatus
  priority: TicketPriority
  category: string
  assignee?: string
  createdAt: string
  updatedAt: string
}

export interface DashboardStats {
  total: number
  totalGrowth: number
  inProgress: number
  awaitingAction: number
  finished: number
  finishedGrowth: number
  delayed: number
  slaCompliance: number
  slaGrowth: number
}

export interface StatusBreakdown {
  status: TicketStatus
  label: string
  count: number
  color: string
}

export interface DailyTicketCount {
  day: string
  count: number
}

export interface PriorityBreakdown {
  priority: TicketPriority
  label: string
  count: number
  color: string
}

export interface TicketHistoryEntry {
  id: number
  status: TicketStatus
  label: string
  description: string
  timestamp: string
  user: string
}

export interface Feature {
  id: string
  title: string
  description: string
  icon: string
  color: string
}

export interface ProcessStep {
  step: number
  title: string
  description: string
}

export interface User {
  name: string
  role: string
  avatar?: string
}

export interface AuthUser {
  id: string
  name: string
  email: string
  role: string
  createdAt?: string
}
