import { useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowLeft, Calendar, Download, Filter } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { useTicketsRecentes } from '@/hooks/useDashboard'
import { exportCsv } from '@/lib/csv'
import { formatDate, priorityLabels, statusLabels } from '@/lib/ticket-utils'
import type { TicketStatus } from '@/types'
import toast from 'react-hot-toast'

const reportMeta: Record<string, { title: string; description: string }> = {
  status: { title: 'Chamados por Status', description: 'Distribuição de chamados por status atual' },
  sla: { title: 'Cumprimento de SLA', description: 'Percentual de SLA cumprido por período e equipe' },
  'tempo-resolucao': { title: 'Tempo Médio de Resolução', description: 'Média de horas para resolução por categoria' },
  prioridade: { title: 'Chamados por Prioridade', description: 'Volume e evolução por prioridade' },
  equipes: { title: 'Desempenho por Equipe', description: 'Comparativo de produtividade entre equipes' },
}

const statusOptions: { value: TicketStatus | 'todos'; label: string }[] = [
  { value: 'todos', label: 'Todos' },
  { value: 'novo', label: 'Novo' },
  { value: 'em_andamento', label: 'Em Andamento' },
  { value: 'aguardando', label: 'Aguardando' },
  { value: 'resolvido', label: 'Resolvido' },
  { value: 'fechado', label: 'Fechado' },
]

export function ReportBuilderPage() {
  const { id } = useParams()
  const meta = reportMeta[id ?? 'status'] ?? reportMeta.status
  const { data: tickets } = useTicketsRecentes()

  const [period, setPeriod] = useState('')
  const [team, setTeam] = useState('todas')
  const [status, setStatus] = useState<TicketStatus | 'todos'>('todos')
  const [applied, setApplied] = useState(false)

  const appliedStart = applied ? new Date(period) : null

  const filtered = (tickets ?? []).filter((ticket) => {
    if (status !== 'todos' && ticket.status !== status) return false
    if (team !== 'todas' && (ticket.category ?? '') !== team) return false
    if (appliedStart) {
      const createdAt = new Date(ticket.createdAt)
      if (createdAt < appliedStart) return false
    }
    return true
  })

  function applyFilters() {
    setApplied(true)
  }

  function handleExport() {
    const rows = filtered.map((t) => [
      t.id,
      t.title,
      statusLabels[t.status],
      priorityLabels[t.priority],
      t.category,
      t.assignee ?? '',
      formatDate(t.createdAt),
      formatDate(t.updatedAt),
    ])
    exportCsv(`nexopera-relatorio-${meta.title.toLowerCase().replace(/\s+/g, '-')}.csv`, ['ID', 'Título', 'Status', 'Prioridade', 'Categoria', 'Responsável', 'Criado em', 'Atualizado em'], rows)
    toast.success('Relatório exportado com sucesso.')
  }

  return (
    <DashboardLayout>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}>
        <div className="flex items-center gap-4 mb-6">
          <Link
          to="/relatorios"
          aria-label="Voltar para relatórios"
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-[var(--color-nex-card-border)] px-3 py-2 text-nex-muted transition-colors hover:bg-white/5 hover:text-nex-text"
        >
          <ArrowLeft size={16} />
        </Link>
          <div>
            <h1 className="text-2xl font-bold text-nex-text">{meta.title}</h1>
            <p className="text-gray-500 mt-1">{meta.description}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <Card className="lg:col-span-1 p-5">
            <h3 className="font-semibold text-nex-text mb-4 flex items-center gap-2"><Filter size={18} /> Filtros</h3>
            <div className="space-y-4">
              <div>
                <label htmlFor="report-period" className="text-sm text-gray-400">Período (a partir de)</label>
                <div className="mt-1 flex items-center gap-2 border border-[var(--color-nex-card-border)] rounded-lg px-3 py-2">
                  <Calendar size={16} className="text-gray-500" />
                  <input
                    id="report-period"
                    type="date"
                    value={period}
                    onChange={(e) => setPeriod(e.target.value)}
                    className="bg-transparent outline-none text-sm w-full"
                  />
                </div>
              </div>
              <div>
                <label htmlFor="report-team" className="text-sm text-gray-400">Categoria</label>
                <select
                  id="report-team"
                  value={team}
                  onChange={(e) => setTeam(e.target.value)}
                  className="mt-1 w-full border border-[var(--color-nex-card-border)] rounded-lg px-3 py-2 bg-[var(--color-nex-card)] text-sm"
                >
                  <option value="todas">Todas</option>
                  <option>Suporte Técnico</option>
                  <option>Infraestrutura</option>
                  <option>Software</option>
                  <option>Hardware</option>
                  <option>Rede</option>
                  <option>Acessos e Permissões</option>
                </select>
              </div>
              <div>
                <label htmlFor="report-status" className="text-sm text-gray-400">Status</label>
                <select
                  id="report-status"
                  value={status}
                  onChange={(e) => setStatus(e.target.value as TicketStatus | 'todos')}
                  className="mt-1 w-full border border-[var(--color-nex-card-border)] rounded-lg px-3 py-2 bg-[var(--color-nex-card)] text-sm"
                >
                  {statusOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
              <Button className="w-full" onClick={applyFilters}>
                Aplicar filtros
              </Button>
            </div>
          </Card>

          <Card className="lg:col-span-2 p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-nex-text">Resultados</h3>
              <Button variant="ghost" size="sm" icon={<Download size={16} />} onClick={handleExport} disabled={filtered.length === 0}>
                Exportar CSV
              </Button>
            </div>
            {!applied ? (
              <div className="border border-dashed border-[var(--color-nex-card-border)] rounded-xl h-80 flex items-center justify-center text-gray-500">
                Gráfico e tabela aparecerão aqui após aplicar filtros
              </div>
            ) : filtered.length === 0 ? (
              <div className="border border-dashed border-[var(--color-nex-card-border)] rounded-xl h-80 flex items-center justify-center text-gray-500">
                Nenhum chamado encontrado com os filtros selecionados.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left text-xs text-gray-400 border-b border-[var(--color-nex-card-border)]">
                      <th scope="col" className="px-4 py-3 font-medium">ID</th>
                      <th scope="col" className="px-4 py-3 font-medium">Título</th>
                      <th scope="col" className="px-4 py-3 font-medium">Status</th>
                      <th scope="col" className="px-4 py-3 font-medium">Prioridade</th>
                      <th scope="col" className="px-4 py-3 font-medium">Criado em</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((ticket) => (
                      <tr key={ticket.id} className="border-b border-[var(--color-nex-card-border)] hover:bg-white/5 transition-colors">
                        <td className="px-4 py-3 font-medium text-nex-text">#{ticket.id}</td>
                        <td className="px-4 py-3 text-nex-text">{ticket.title}</td>
                        <td className="px-4 py-3 text-gray-500">{statusLabels[ticket.status]}</td>
                        <td className="px-4 py-3 text-gray-500">{priorityLabels[ticket.priority]}</td>
                        <td className="px-4 py-3 text-gray-500">{formatDate(ticket.createdAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </div>
      </motion.div>
    </DashboardLayout>
  )
}
