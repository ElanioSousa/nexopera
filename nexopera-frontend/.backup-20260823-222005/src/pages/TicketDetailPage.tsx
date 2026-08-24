import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft } from 'lucide-react'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { Badge } from '@/components/ui/Badge'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { useTicket } from '@/hooks/useDashboard'
import { updateTicketStatus } from '@/data/ticket-store'
import { useAuth } from '@/auth/AuthContext'
import { hasPermission, Permission } from '@/auth/permissions'
import { formatDateTime, priorityLabels, statusLabels } from '@/lib/ticket-utils'
import type { TicketStatus } from '@/types'
import toast from 'react-hot-toast'
import { mutate } from 'swr'

const statusOptions: TicketStatus[] = ['novo', 'em_andamento', 'aguardando', 'resolvido', 'fechado']

export function TicketDetailPage() {
  const { id } = useParams<{ id: string }>()
  const { user } = useAuth()
  const canUpdate = hasPermission(user, Permission.TICKET_UPDATE)
  const ticketId = Number(id)
  const validId = Number.isInteger(ticketId) && ticketId > 0 ? ticketId : null
  const { data: ticket, isLoading } = useTicket(validId ?? 0)
  const [status, setStatus] = useState<TicketStatus>(ticket?.status ?? 'novo')
  const [updating, setUpdating] = useState(false)

  useEffect(() => {
    if (ticket) setStatus(ticket.status)
  }, [ticket])

  async function handleStatusUpdate() {
    if (!validId || !ticket || status === ticket.status) return
    setUpdating(true)
    try {
      const ok = updateTicketStatus(validId, status)
      if (!ok) {
        toast.error('Não foi possível atualizar o chamado.')
        return
      }
      await mutate(`/tickets/${validId}`)
      await mutate('/tickets')
      await mutate('/dashboard/stats')
      toast.success('Status atualizado com sucesso.')
    } finally {
      setUpdating(false)
    }
  }

  return (
    <DashboardLayout>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}>
        <Link
          to="/chamados/todos"
          className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-nex-text transition-colors"
        >
          <ArrowLeft size={16} /> Voltar para chamados
        </Link>

        {isLoading ? (
          <Card className="mt-6">
            <div className="h-6 w-1/3 bg-white/5 rounded animate-pulse mb-4" />
            <div className="h-4 w-2/3 bg-white/5 rounded animate-pulse" />
          </Card>
        ) : !validId || !ticket ? (
          <Card className="mt-6">
            <div className="text-center py-10">
              <h1 className="text-xl font-bold text-nex-text">Chamado não encontrado</h1>
              <p className="text-gray-500 text-sm mt-2">
                O chamado que você procura não existe ou foi removido.
              </p>
              <Link
                to="/chamados/todos"
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-[var(--color-nex-card-border)] px-3 py-1.5 text-sm text-[var(--color-nex-text)] transition-colors hover:bg-white/5"
              >
                Ver todos os chamados
              </Link>
            </div>
          </Card>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">
            <div className="lg:col-span-2">
              <Card>
                <div className="flex items-start justify-between gap-4 flex-wrap">
                  <div>
                    <div className="flex items-center gap-3">
                      <h1 className="text-xl font-bold text-nex-text">#{ticket.id} — {ticket.title}</h1>
                      <Badge variant={ticket.status}>{statusLabels[ticket.status]}</Badge>
                    </div>
                    <p className="text-sm text-gray-400 mt-1">
                      Aberto em {formatDateTime(ticket.createdAt)}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6 text-sm">
                  <div>
                    <p className="text-gray-400 text-xs">Categoria</p>
                    <p className="font-medium text-nex-text mt-0.5">{ticket.category}</p>
                  </div>
                  <div>
                    <p className="text-gray-400 text-xs">Prioridade</p>
                    <p className="mt-0.5">
                      <Badge variant={ticket.priority}>{priorityLabels[ticket.priority]}</Badge>
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-400 text-xs">Responsável</p>
                    <p className="font-medium text-nex-text mt-0.5">{ticket.assignee ?? 'Não atribuído'}</p>
                  </div>
                  <div>
                    <p className="text-gray-400 text-xs">Atualização</p>
                    <p className="font-medium text-nex-text mt-0.5">{formatDateTime(ticket.updatedAt)}</p>
                  </div>
                </div>

                <div className="mt-6">
                  <h3 className="text-sm font-semibold text-nex-text mb-2">Descrição</h3>
                  <p className="text-sm text-gray-600 leading-relaxed">{ticket.description}</p>
                </div>
              </Card>
            </div>

            <div className="lg:col-span-1 space-y-6">
              <Card>
                <h3 className="text-sm font-semibold text-nex-text mb-4">Histórico</h3>
                <div className="space-y-5">
                  <div className="flex gap-3">
                    <div className="w-2 h-2 rounded-full bg-nex-yellow mt-1.5 shrink-0" />
                    <div>
                      <p className="text-sm font-medium text-nex-text">Chamado aberto</p>
                      <p className="text-xs text-gray-400">Criado pelo usuário</p>
                      <p className="text-xs text-nex-muted mt-0.5">{formatDateTime(ticket.createdAt)}</p>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <div className="w-2 h-2 rounded-full bg-nex-yellow mt-1.5 shrink-0" />
                    <div>
                      <p className="text-sm font-medium text-nex-text">
                        Status: {statusLabels[ticket.status]}
                      </p>
                      <p className="text-xs text-gray-400">Última atualização</p>
                      <p className="text-xs text-nex-muted mt-0.5">{formatDateTime(ticket.updatedAt)}</p>
                    </div>
                  </div>
                </div>
              </Card>

              {canUpdate && (
                <Card>
                  <h3 className="text-sm font-semibold text-nex-text mb-4">Atualizar Status</h3>
                  <label htmlFor="ticket-status" className="block text-sm font-medium text-nex-text mb-1.5">
                    Novo status
                  </label>
                  <select
                    id="ticket-status"
                    value={status}
                    onChange={(e) => setStatus(e.target.value as TicketStatus)}
                    className="w-full px-3 py-2.5 bg-[var(--color-nex-card)] border border-[var(--color-nex-card-border)] rounded-xl text-sm text-nex-text focus:outline-none focus:ring-2 focus:ring-nex-yellow/40 focus:border-nex-yellow transition-all"
                  >
                    {statusOptions.map((option) => (
                      <option key={option} value={option}>
                        {statusLabels[option]}
                      </option>
                    ))}
                  </select>
                  <Button
                    className="w-full mt-3"
                    size="sm"
                    disabled={updating || status === ticket.status}
                    onClick={handleStatusUpdate}
                  >
                    {updating ? 'Salvando...' : 'Salvar status'}
                  </Button>
                </Card>
              )}
            </div>
          </div>
        )}
      </motion.div>
    </DashboardLayout>
  )
}