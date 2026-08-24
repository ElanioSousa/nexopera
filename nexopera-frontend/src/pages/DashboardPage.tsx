import { motion } from 'framer-motion'
import { Activity, AlertTriangle, Calendar, CheckCircle2, Layers } from 'lucide-react'
import { Link } from 'react-router-dom'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { StatCard } from '@/components/dashboard/StatCard'
import { ProjectAnalyticsChart } from '@/components/dashboard/ProjectAnalyticsChart'
import { TeamCollaborationCard } from '@/components/dashboard/TeamCollaborationCard'
import { ProjectProgressCard } from '@/components/dashboard/ProjectProgressCard'
import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { useDashboardStats, useTicketsRecentes } from '@/hooks/useDashboard'
import { useAuth } from '@/auth/AuthContext'
import { formatDate, priorityLabels } from '@/lib/ticket-utils'

export function DashboardPage() {
  const { data: stats, isLoading } = useDashboardStats()
  const { data: tickets, isLoading: isLoadingTickets } = useTicketsRecentes()
  const { user } = useAuth()

  const recentTickets = (tickets ?? []).slice(0, 5)

  return (
    <DashboardLayout>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }}>
        <div className="flex items-end justify-between flex-wrap gap-4">
          <div>
            <h1 className="font-display text-3xl font-bold text-nex-text">Dashboard</h1>
            <p className="text-gray-500 mt-1">
              Olá, <span className="font-medium text-nex-text">{user?.name.split(' ')[0] ?? 'usuário'}</span> — acompanhe seus chamados com facilidade.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Link
              to="/chamados/novo"
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-nex-yellow px-4 py-2 text-sm font-semibold text-nex-dark transition-colors hover:bg-nex-yellow-dark"
            >
              + Novo Chamado
            </Link>
            <Link
              to="/relatorios"
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-[var(--color-nex-card-border)] px-4 py-2 text-sm text-[var(--color-nex-text)] transition-colors hover:bg-white/5"
            >
              Ver Relatórios
            </Link>
          </div>
        </div>

        {isLoading || !stats ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-32 bg-[var(--color-nex-card)] rounded-2xl animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
            <StatCard
              title="Total de Chamados"
              value={stats.total}
              icon={Layers}
              growth={stats.totalGrowth}
              delay={0}
              dark
            />
            <StatCard
              title="Em Andamento"
              value={stats.inProgress}
              icon={Activity}
              accent="#3b82f6"
              subtitle={`${stats.awaitingAction} aguardando ação`}
              delay={0.05}
            />
            <StatCard title="Finalizados" value={stats.finished} icon={CheckCircle2} accent="#10b981" growth={stats.finishedGrowth} delay={0.1} />
            <StatCard
              title="Atrasados"
              value={stats.delayed}
              icon={AlertTriangle}
              accent="#ef4444"
              subtitle="Precisam de atenção"
              alert
              delay={0.15}
            />
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mt-6">
          <div className="lg:col-span-2">
            <ProjectAnalyticsChart />
          </div>
          <Card delay={0.25} className="h-80 flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-nex-text">Chamados Recentes</h3>
              <Link to="/chamados/todos" className="text-xs text-nex-yellow-dark hover:underline">
                Ver todos
              </Link>
            </div>
            <div className="flex-1 overflow-y-auto space-y-3">
              {isLoadingTickets ? (
                <div className="space-y-3">
                  {Array.from({ length: 3 }).map((_, i) => (
                    <div key={i} className="h-12 bg-[var(--color-nex-card)] rounded-xl animate-pulse" />
                  ))}
                </div>
              ) : recentTickets.length === 0 ? (
                <p className="text-gray-500 text-sm py-4">Nenhum chamado registrado ainda.</p>
              ) : (
                recentTickets.map((ticket) => (
                  <Link key={ticket.id} to={`/chamados/${ticket.id}`} className="flex items-center gap-3 group">
                    <div className="w-9 h-9 rounded-lg bg-nex-yellow/10 flex items-center justify-center text-nex-yellow-dark shrink-0 group-hover:bg-nex-yellow/20 transition-colors">
                      <Calendar size={16} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-nex-text truncate group-hover:text-nex-yellow-dark transition-colors">
                        {ticket.title}
                      </p>
                      <p className="text-xs text-gray-500">{formatDate(ticket.updatedAt)}</p>
                    </div>
                    <Badge variant={ticket.priority}>{priorityLabels[ticket.priority]}</Badge>
                  </Link>
                ))
              )}
            </div>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mt-6">
          <div className="lg:col-span-2">
            <TeamCollaborationCard />
          </div>
          <ProjectProgressCard />
        </div>
      </motion.div>
    </DashboardLayout>
  )
}
