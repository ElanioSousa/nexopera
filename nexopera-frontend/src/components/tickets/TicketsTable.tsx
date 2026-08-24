import { Link } from 'react-router-dom'
import { Badge } from '@/components/ui/Badge'
import { Card } from '@/components/ui/Card'
import { formatDate, priorityLabels, statusLabels } from '@/lib/ticket-utils'
import type { Ticket } from '@/types'
import { Trash2 } from 'lucide-react'

interface TicketsTableProps {
  tickets: Ticket[]
  isLoading?: boolean
  emptyMessage?: string
  onDelete?: (id: number) => void
}

export function TicketsTable({ tickets, isLoading, emptyMessage = 'Nenhum chamado encontrado.', onDelete }: TicketsTableProps) {
  if (isLoading) {
    return (
      <Card className="mt-6">
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-12 bg-white/5 rounded-lg animate-pulse" />
          ))}
        </div>
      </Card>
    )
  }

  if (tickets.length === 0) {
    return (
      <Card className="mt-6">
        <p className="text-gray-500 text-center py-8">{emptyMessage}</p>
      </Card>
    )
  }

  return (
    <>
      <div className="mt-6 space-y-3 sm:hidden">
        {tickets.map((ticket) => (
          <Card key={ticket.id} className="p-4">
            <div className="flex items-start justify-between gap-3">
              <Link to={`/chamados/${ticket.id}`} className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-nex-yellow">#{ticket.id}</p>
                <p className="font-medium text-nex-text mt-0.5 truncate">{ticket.title}</p>
              </Link>
              {onDelete && (
                <button
                  onClick={() => onDelete(ticket.id)}
                  className="shrink-0 p-1.5 rounded-lg hover:bg-red-500/10 text-gray-400 hover:text-red-400 transition-colors"
                  aria-label="Excluir chamado"
                >
                  <Trash2 size={16} />
                </button>
              )}
            </div>
            <div className="flex items-center gap-2 flex-wrap mt-3">
              <Badge variant={ticket.priority}>{priorityLabels[ticket.priority]}</Badge>
              <Badge variant={ticket.status}>{statusLabels[ticket.status]}</Badge>
            </div>
            <div className="text-xs text-gray-500 mt-3 flex items-center justify-between gap-2">
              <span className="truncate">{ticket.category} · {ticket.assignee ?? 'Sem responsável'}</span>
              <span className="shrink-0 text-gray-400">{formatDate(ticket.updatedAt)}</span>
            </div>
          </Card>
        ))}
      </div>

      <Card className="mt-6 overflow-hidden p-0 hidden sm:block">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-xs text-gray-400 border-b border-[var(--color-nex-card-border)]">
              <th scope="col" className="px-5 py-3 font-medium">#</th>
              <th scope="col" className="px-5 py-3 font-medium">Título</th>
              <th scope="col" className="px-5 py-3 font-medium">Categoria</th>
              <th scope="col" className="px-5 py-3 font-medium">Prioridade</th>
              <th scope="col" className="px-5 py-3 font-medium">Status</th>
              <th scope="col" className="px-5 py-3 font-medium">Responsável</th>
              <th scope="col" className="px-5 py-3 font-medium">Atualização</th>
              {onDelete && <th scope="col" className="px-5 py-3 font-medium w-20">Ações</th>}
            </tr>
          </thead>
          <tbody>
            {tickets.map((ticket) => (
              <tr key={ticket.id} className="border-b border-[var(--color-nex-card-border)] hover:bg-white/5 transition-colors">
                <td className="px-5 py-3">
                  <Link to={`/chamados/${ticket.id}`} className="font-semibold text-nex-yellow hover:underline">
                    #{ticket.id}
                  </Link>
                </td>
                <td className="px-5 py-3">
                  <Link to={`/chamados/${ticket.id}`} className="font-medium text-nex-text hover:underline">
                    {ticket.title}
                  </Link>
                </td>
                <td className="px-5 py-3 text-gray-500">{ticket.category}</td>
                <td className="px-5 py-3">
                  <Badge variant={ticket.priority}>{priorityLabels[ticket.priority]}</Badge>
                </td>
                <td className="px-5 py-3">
                  <Badge variant={ticket.status}>{statusLabels[ticket.status]}</Badge>
                </td>
                <td className="px-5 py-3 text-gray-500">{ticket.assignee ?? '—'}</td>
                <td className="px-5 py-3 text-gray-400">{formatDate(ticket.updatedAt)}</td>
                {onDelete && (
                  <td className="px-5 py-3">
                    <button
                      onClick={() => onDelete(ticket.id)}
                      className="p-1.5 rounded-lg hover:bg-red-500/10 text-gray-400 hover:text-red-400 transition-colors"
                      aria-label="Excluir chamado"
                    >
                      <Trash2 size={16} />
                    </button>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      </Card>
    </>
  )
}