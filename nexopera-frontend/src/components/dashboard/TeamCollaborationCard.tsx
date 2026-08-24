import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { useTicketsRecentes } from '@/hooks/useDashboard'
import { statusLabels } from '@/lib/ticket-utils'

const avatarColors = [
  'bg-nex-yellow text-nex-dark',
  'bg-blue-500 text-white',
  'bg-amber-500 text-white',
  'bg-purple-500 text-white',
  'bg-pink-500 text-white',
]

export function TeamCollaborationCard() {
  const { data: tickets, isLoading } = useTicketsRecentes()

  if (isLoading || !tickets) {
    return (
      <Card className="h-80 flex items-center justify-center">
        <div className="animate-pulse text-gray-500">Carregando...</div>
      </Card>
    )
  }

  const seen = new Set<string>()
  const members = tickets
    .filter((t) => t.assignee)
    .filter((t) => {
      if (seen.has(t.assignee as string)) return false
      seen.add(t.assignee as string)
      return true
    })
    .slice(0, 5)

  return (
    <Card delay={0.3} className="h-full">
      <h3 className="text-sm font-semibold text-nex-text mb-4">Equipe</h3>
      <div className="space-y-4">
        {members.map((ticket, index) => (
          <div key={ticket.id} className="flex items-center gap-3">
            <div
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-semibold ${avatarColors[index % avatarColors.length]}`}
            >
              {(ticket.assignee ?? '?').charAt(0)}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-nex-text">{ticket.assignee}</p>
              <p className="truncate text-xs text-gray-500">
                Trabalhando em <span className="text-nex-text">{ticket.title}</span>
              </p>
            </div>
            <Badge variant={ticket.status}>{statusLabels[ticket.status]}</Badge>
          </div>
        ))}
        {members.length === 0 && <p className="text-sm text-gray-500">Nenhum atendente com chamados atribuídos.</p>}
      </div>
    </Card>
  )
}
