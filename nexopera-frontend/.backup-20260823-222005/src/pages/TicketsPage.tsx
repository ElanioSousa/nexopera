import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Search } from 'lucide-react'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { TicketsTable } from '@/components/tickets/TicketsTable'
import { useTickets } from '@/hooks/useDashboard'
import { deleteTicket } from '@/data/ticket-store'
import { useAuth } from '@/auth/AuthContext'
import { canDeleteTicket } from '@/auth/permissions'
import Swal from 'sweetalert2'
import toast from 'react-hot-toast'
import { mutate } from 'swr'
import type { TicketStatus } from '@/types'

const statusFilter: { value: TicketStatus | 'todos'; label: string }[] = [
  { value: 'todos', label: 'Todos' },
  { value: 'novo', label: 'Novo' },
  { value: 'em_andamento', label: 'Em Andamento' },
  { value: 'aguardando', label: 'Aguardando' },
  { value: 'resolvido', label: 'Resolvido' },
  { value: 'fechado', label: 'Fechado' },
]

export function TicketsPage() {
  const { data: tickets, isLoading } = useTickets()
  const { user } = useAuth()
  const canDelete = canDeleteTicket(user)
  const [searchParams] = useSearchParams()
  const [query, setQuery] = useState(searchParams.get('q') ?? '')
  const [status, setStatus] = useState<TicketStatus | 'todos'>('todos')

  const handleDelete = async (id: number) => {
    const result = await Swal.fire({
      title: 'Excluir chamado?',
      text: 'Esta ação não pode ser desfeita.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#6b7280',
      confirmButtonText: 'Sim, excluir',
      cancelButtonText: 'Cancelar',
    })

    if (!result.isConfirmed) return

    try {
      const ok = deleteTicket(id)
      if (ok) {
        await mutate('/tickets')
        await mutate('/dashboard/stats')
        toast.success('Chamado excluído com sucesso.')
      } else {
        toast.error('Não foi possível excluir o chamado.')
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Erro ao excluir o chamado.')
    }
  }

  const filtered = (tickets ?? []).filter((ticket) => {
    const matchesQuery =
      query.trim() === '' ||
      ticket.title.toLowerCase().includes(query.toLowerCase()) ||
      ticket.id.toString().includes(query.trim()) ||
      ticket.category.toLowerCase().includes(query.toLowerCase())
    const matchesStatus = status === 'todos' || ticket.status === status
    return matchesQuery && matchesStatus
  })

  return (
    <DashboardLayout>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}>
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-2xl font-bold text-nex-text">Todos os Chamados</h1>
            <p className="text-gray-500 mt-1">{filtered.length} chamados</p>
          </div>

          <div className="flex w-full items-center gap-3 flex-wrap sm:w-auto">
            <div className="relative min-w-0 flex-1 sm:flex-none">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                aria-label="Buscar chamados"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Buscar por título, #ID, categoria..."
                className="w-full sm:w-72 pl-9 pr-3 py-2 bg-[var(--color-nex-card)] border border-[var(--color-nex-card-border)] rounded-xl text-sm text-nex-text placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-nex-yellow/40 focus:border-nex-yellow transition-all"
              />
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 mt-4 flex-wrap">
          {statusFilter.map((filter) => (
            <button
              key={filter.value}
              type="button"
              aria-pressed={status === filter.value}
              onClick={() => setStatus(filter.value)}
              className={`px-3 py-1.5 rounded-full text-sm transition-colors ${
                status === filter.value
                  ? 'bg-nex-yellow text-nex-dark font-medium'
                  : 'bg-[var(--color-nex-card)] text-gray-400 border border-[var(--color-nex-card-border)] hover:border-nex-yellow'
              }`}
            >
              {filter.label}
            </button>
          ))}
        </div>

        <TicketsTable tickets={filtered} isLoading={isLoading} onDelete={canDelete ? handleDelete : undefined} />
      </motion.div>
    </DashboardLayout>
  )
}