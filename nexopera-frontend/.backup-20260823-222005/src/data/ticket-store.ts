import type { Ticket, TicketPriority, TicketStatus } from '@/types'
import { seedTickets } from '@/data/seeds'
import { normalizeSingleLine, normalizeText } from '@/lib/validation'
import { getStoredUser } from '@/auth/auth-service'
import { hasPermission, canDeleteTicket, Permission } from '@/auth/permissions'

const KEY = 'nexopera_tickets'
let cache: Ticket[] | null = null

function assertPermission(permission: Permission): void {
  if (!hasPermission(getStoredUser(), permission)) {
    throw new Error('Permissão negada.')
  }
}

const ALLOWED_PRIORITIES: TicketPriority[] = ['baixa', 'media', 'alta']
const MAX_CATEGORY_LENGTH = 60

export interface NewTicketInput {
  title: string
  description: string
  priority: TicketPriority
  category: string
  assignee?: string
}

function seed(): Ticket[] {
  if (cache) return cache
  const raw = localStorage.getItem(KEY)
  if (raw) {
    try {
      cache = JSON.parse(raw) as Ticket[]
      return cache
    } catch {
      cache = null
    }
  }
  cache = seedTickets
  localStorage.setItem(KEY, JSON.stringify(cache))
  return cache
}

function persist(): void {
  if (cache) localStorage.setItem(KEY, JSON.stringify(cache))
}

export function getTickets(): Ticket[] {
  return [...seed()]
}

export function getTicket(id: number): Ticket | undefined {
  return getTickets().find((t) => t.id === id)
}

export function addTicket(input: NewTicketInput): Ticket {
  assertPermission(Permission.TICKET_CREATE)
  const tickets = seed()

  if (!ALLOWED_PRIORITIES.includes(input.priority)) {
    throw new Error('Prioridade inválida.')
  }

  const title = normalizeSingleLine(input.title, 120)
  const description = normalizeText(input.description, 2000)
  const category = normalizeSingleLine(input.category, MAX_CATEGORY_LENGTH)

  if (title.length < 5) throw new Error('O título deve ter pelo menos 5 caracteres.')
  if (description.length < 10) throw new Error('Descreva o problema com pelo menos 10 caracteres.')
  if (!category) throw new Error('Categoria inválida.')

  const id = Math.max(0, ...tickets.map((t) => t.id)) + 1
  const now = new Date().toISOString()
  const ticket: Ticket = {
    id,
    title,
    description,
    status: 'novo',
    priority: input.priority,
    category,
    assignee: input.assignee ? normalizeSingleLine(input.assignee, 80) : undefined,
    createdAt: now,
    updatedAt: now,
  }
  cache = [ticket, ...tickets]
  persist()
  return ticket
}

export function resetTickets(): void {
  cache = seedTickets
  localStorage.setItem(KEY, JSON.stringify(cache))
}

export function deleteTicket(id: number): boolean {
  if (!canDeleteTicket(getStoredUser())) {
    throw new Error('Permissão negada.')
  }
  const tickets = seed()
  const index = tickets.findIndex((t) => t.id === id)
  if (index === -1) return false
  cache = tickets.filter((t) => t.id !== id)
  persist()
  return true
}

export function updateTicketStatus(id: number, status: TicketStatus): boolean {
  assertPermission(Permission.TICKET_UPDATE)
  const tickets = seed()
  const index = tickets.findIndex((t) => t.id === id)
  if (index === -1) return false
  cache = tickets.map((t) => (t.id === id ? { ...t, status, updatedAt: new Date().toISOString() } : t))
  persist()
  return true
}