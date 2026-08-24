import { useMemo } from 'react'
import { motion } from 'framer-motion'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { TicketsTable } from '@/components/tickets/TicketsTable'
import { useTickets } from '@/hooks/useDashboard'
import { useAuth } from '@/auth/AuthContext'

export function MyTicketsPage() {
  const { user } = useAuth()
  const { data: tickets, isLoading } = useTickets()

  const mine = useMemo(
    () => (tickets ?? []).filter((ticket) => ticket.assignee === user?.name),
    [tickets, user?.name],
  )

  return (
    <DashboardLayout>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}>
        <h1 className="text-2xl font-bold text-nex-text">Meus Chamados</h1>
        <p className="text-gray-500 mt-1">Chamados atribuídos a você ({mine.length})</p>
        <TicketsTable tickets={mine} isLoading={isLoading} emptyMessage="Nenhum chamado atribuído a você." />
      </motion.div>
    </DashboardLayout>
  )
}