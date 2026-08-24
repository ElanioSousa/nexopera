import { useMemo } from 'react'
import { motion } from 'framer-motion'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { TicketsTable } from '@/components/tickets/TicketsTable'
import { useTickets } from '@/hooks/useDashboard'
import { useAuth } from '@/auth/AuthContext'
import { Role } from '@/auth/permissions'

/**
 * "Meus chamados" significa coisas diferentes por papel:
 * - atendente: chamados atribuídos a ele (responsavelId)
 * - cliente:   chamados que ele abriu (o back-end já restringe sozinho)
 *
 * Antes isto era um filter sobre a lista inteira comparando `assignee` com o
 * nome do usuário — o que quebra com homônimos e só enxergava a página
 * carregada. Agora o filtro vai no servidor, pelo id.
 */
export function MyTicketsPage() {
  const { user } = useAuth()
  const ehAtendente = user?.role === Role.ADMIN || user?.role === Role.COORD

  const filtros = useMemo(
    () =>
      ehAtendente && user
        ? { responsavelId: user.id, porPagina: 50 }
        : { porPagina: 50 },
    [ehAtendente, user],
  )

  const { data, isLoading } = useTickets(filtros)
  const tickets = data?.itens ?? []

  return (
    <DashboardLayout>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}>
        <h1 className="text-2xl font-bold text-nex-text">Meus Chamados</h1>
        <p className="text-gray-500 mt-1">
          {ehAtendente
            ? `Chamados atribuídos a você (${data?.total ?? 0})`
            : `Chamados que você abriu (${data?.total ?? 0})`}
        </p>
        <TicketsTable
          tickets={tickets}
          isLoading={isLoading}
          emptyMessage={
            ehAtendente
              ? 'Nenhum chamado atribuído a você.'
              : 'Você ainda não abriu nenhum chamado.'
          }
        />
      </motion.div>
    </DashboardLayout>
  )
}
