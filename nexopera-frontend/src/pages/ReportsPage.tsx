import { motion } from 'framer-motion'
import { BarChart3, Clock, Download, Filter, Layers, Timer, Users } from 'lucide-react'
import { Link } from 'react-router-dom'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { useTicketsRecentes } from '@/hooks/useDashboard'
import { exportCsv } from '@/lib/csv'
import { formatDate, priorityLabels, statusLabels } from '@/lib/ticket-utils'
import toast from 'react-hot-toast'

const reports = [
  { id: 'status', title: 'Chamados por Status', description: 'Distribuição de chamados por status atual', icon: Layers, color: '#8b5cf6' },
  { id: 'sla', title: 'Cumprimento de SLA', description: 'Percentual de SLA cumprido por período e equipe', icon: Clock, color: '#f59e0b' },
  { id: 'tempo-resolucao', title: 'Tempo Médio de Resolução', description: 'Média de horas para resolução por categoria', icon: Timer, color: '#10b981' },
  { id: 'prioridade', title: 'Chamados por Prioridade', description: 'Volume e evolução por prioridade', icon: BarChart3, color: '#ef4444' },
  { id: 'equipes', title: 'Desempenho por Equipe', description: 'Comparativo de produtividade entre equipes', icon: Users, color: '#3b82f6' },
]

export function ReportsPage() {
  const { data: tickets } = useTicketsRecentes()

  function handleExport() {
    const rows = (tickets ?? []).map((t) => [
      t.id,
      t.title,
      statusLabels[t.status],
      priorityLabels[t.priority],
      t.category,
      t.assignee ?? '',
      formatDate(t.createdAt),
      formatDate(t.updatedAt),
    ])
    exportCsv('nexopera-chamados.csv', ['ID', 'Título', 'Status', 'Prioridade', 'Categoria', 'Responsável', 'Criado em', 'Atualizado em'], rows)
    toast.success('Relatório exportado com sucesso.')
  }

  return (
    <DashboardLayout>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}>
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-2xl font-bold text-nex-text">Relatórios</h1>
            <p className="text-gray-500 mt-1">Gere relatórios personalizados com filtros</p>
          </div>
          <Button icon={<Download size={18} />} onClick={handleExport}>
            Exportar
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-6">
          {reports.map((r) => (
            <Card key={r.id} className="p-5 hover:border-nex-yellow/40 transition-colors">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: `${r.color}20` }}>
                  <r.icon size={20} style={{ color: r.color }} />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-nex-text">{r.title}</h3>
                  <p className="text-sm text-gray-500 mt-1">{r.description}</p>
                </div>
              </div>
              <Link
                to={`/relatorios/${r.id}`}
                className="mt-4 w-full inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-medium text-nex-muted border border-transparent hover:bg-white/5 hover:text-nex-text transition-colors"
              >
                <Filter size={16} />
                Gerar relatório
              </Link>
            </Card>
          ))}
        </div>
      </motion.div>
    </DashboardLayout>
  )
}
