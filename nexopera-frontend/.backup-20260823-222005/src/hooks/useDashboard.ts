import useSWR from 'swr'
import { mockFetcher } from '@/data/mock'
import { getTicket, getTickets } from '@/data/ticket-store'
import type { DailyTicketCount, DashboardStats, PriorityBreakdown, StatusBreakdown, Ticket, TicketStatus } from '@/types'

const STATUS_META: Record<TicketStatus, { label: string; color: string }> = {
  novo: { label: 'Novo', color: '#F5C518' },
  em_andamento: { label: 'Em Andamento', color: '#3B82F6' },
  aguardando: { label: 'Aguardando', color: '#8B5CF6' },
  resolvido: { label: 'Resolvido', color: '#22C55E' },
  fechado: { label: 'Fechado', color: '#6B7280' },
}

const PRIORITY_META: Record<Ticket['priority'], { label: string; color: string }> = {
  alta: { label: 'Alta', color: '#EF4444' },
  media: { label: 'Média', color: '#F5C518' },
  baixa: { label: 'Baixa', color: '#22C55E' },
}

const DELAYED_WINDOW_MS = 48 * 60 * 60 * 1000

function computeDashboardStats(tickets: Ticket[]): DashboardStats {
  const total = tickets.length
  const inProgress = tickets.filter((t) => t.status === 'em_andamento').length
  const awaitingAction = tickets.filter((t) => t.status === 'aguardando').length
  const finished = tickets.filter((t) => t.status === 'resolvido' || t.status === 'fechado').length
  const now = Date.now()
  const delayed = tickets.filter((t) => {
    if (t.status === 'resolvido' || t.status === 'fechado') return false
    return now - new Date(t.updatedAt).getTime() > DELAYED_WINDOW_MS
  }).length

  return {
    total,
    totalGrowth: 0,
    inProgress,
    awaitingAction,
    finished,
    finishedGrowth: 0,
    delayed,
    slaCompliance: total > 0 ? Math.round((finished / total) * 100) : 100,
    slaGrowth: 0,
  }
}

function computeStatusBreakdown(tickets: Ticket[]): StatusBreakdown[] {
  const counts: Record<TicketStatus, number> = {
    novo: 0,
    em_andamento: 0,
    aguardando: 0,
    resolvido: 0,
    fechado: 0,
  }
  tickets.forEach((t) => {
    counts[t.status]++
  })
  return (Object.keys(counts) as TicketStatus[]).map((status) => ({
    status,
    label: STATUS_META[status].label,
    count: counts[status],
    color: STATUS_META[status].color,
  }))
}

function computePriorityBreakdown(tickets: Ticket[]): PriorityBreakdown[] {
  const counts: Record<Ticket['priority'], number> = { alta: 0, media: 0, baixa: 0 }
  tickets.forEach((t) => {
    counts[t.priority]++
  })
  return (Object.keys(counts) as Ticket['priority'][]).map((priority) => ({
    priority,
    label: PRIORITY_META[priority].label,
    count: counts[priority],
    color: PRIORITY_META[priority].color,
  }))
}

function computeDailyTickets(tickets: Ticket[]): DailyTicketCount[] {
  const dayNames = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb']
  const counts = Array.from({ length: 7 }, () => 0)
  tickets.forEach((t) => {
    const day = new Date(t.createdAt).getDay()
    counts[day]++
  })
  return dayNames.map((day, index) => ({ day, count: counts[index] }))
}

export function useDashboardStats() {
  return useSWR<DashboardStats>('/dashboard/stats', () => mockFetcher(computeDashboardStats(getTickets()), 150))
}

export function useStatusBreakdown() {
  return useSWR<StatusBreakdown[]>('/dashboard/status', () => mockFetcher(computeStatusBreakdown(getTickets()), 150))
}

export function useDailyTickets() {
  return useSWR<DailyTicketCount[]>('/dashboard/daily', () => mockFetcher(computeDailyTickets(getTickets()), 150))
}

export function usePriorityBreakdown() {
  return useSWR<PriorityBreakdown[]>('/dashboard/priority', () => mockFetcher(computePriorityBreakdown(getTickets()), 150))
}

export function useTickets() {
  return useSWR<Ticket[]>('/tickets', () => mockFetcher(getTickets(), 150))
}

export function useTicket(id: number) {
  return useSWR<Ticket | undefined>(`/tickets/${id}`, () => mockFetcher(getTicket(id), 150))
}