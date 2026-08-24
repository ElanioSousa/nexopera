import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Search } from 'lucide-react'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { TicketsTable } from '@/components/tickets/TicketsTable'
import { useTickets, revalidarChamados } from '@/hooks/useDashboard'
import { excluirChamado } from '@/data/ticket-store'
import { useAuth } from '@/auth/AuthContext'
import { canDeleteTicket } from '@/auth/permissions'
import Swal from 'sweetalert2'
import toast from 'react-hot-toast'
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
  const { user } = useAuth()
  const canDelete = canDeleteTicket(user)
  const [searchParams] = useSearchParams()

  const [query, setQuery] = useState(searchParams.get('q') ?? '')
  const [buscaAplicada, setBuscaAplicada] = useState(query)
  const [status, setStatus] = useState<TicketStatus | 'todos'>('todos')
  const [pagina, setPagina] = useState(1)

  // Busca com debounce: a filtragem acontece no servidor, então cada tecla
  // seria uma requisição. 400ms é o suficiente para parecer instantâneo.
  useEffect(() => {
    const t = setTimeout(() => {
      setBuscaAplicada(query)
      setPagina(1)
    }, 400)
    return () => clearTimeout(t)
  }, [query])

  const filtros = useMemo(
    () => ({
      status: status === 'todos' ? undefined : status,
      busca: buscaAplicada || undefined,
      pagina,
      porPagina: 20,
    }),
    [status, buscaAplicada, pagina],
  )

  const { data, isLoading } = useTickets(filtros)
  const tickets = data?.itens ?? []

  const handleDelete = async (id: number) => {
    const result = await Swal.fire({
      title: `Excluir chamado #${id}?`,
      text: 'O histórico de interações também será apagado. Esta ação não pode ser desfeita.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#6b7280',
      confirmButtonText: 'Sim, excluir',
      cancelButtonText: 'Cancelar',
    })

    if (!result.isConfirmed) return

    try {
      await excluirChamado(id)
      revalidarChamados(id)
      toast.success('Chamado excluído.')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Erro ao excluir o chamado.')
    }
  }

  return (
    <DashboardLayout>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}>
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-2xl font-bold text-nex-text">Chamados</h1>
            <p className="text-gray-500 mt-1">
              {isLoading ? 'Carregando...' : `${data?.total ?? 0} chamados`}
            </p>
          </div>

          <div className="relative">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar por título ou descrição..."
              aria-label="Buscar chamados"
              className="pl-9 pr-3 py-2 w-72 bg-[var(--color-nex-card)] border border-[var(--color-nex-card-border)] rounded-xl text-sm text-nex-text focus:outline-none focus:ring-2 focus:ring-nex-yellow/40 focus:border-nex-yellow transition-all"
            />
          </div>
        </div>

        <div className="flex gap-2 flex-wrap mt-6">
          {statusFilter.map((filter) => (
            <button
              key={filter.value}
              type="button"
              aria-pressed={status === filter.value}
              onClick={() => {
                setStatus(filter.value)
                setPagina(1)
              }}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all border ${
                status === filter.value
                  ? 'bg-nex-yellow/15 text-nex-yellow border-nex-yellow/30'
                  : 'bg-white/5 text-gray-400 border-[var(--color-nex-card-border)] hover:border-gray-500 hover:text-white'
              }`}
            >
              {filter.label}
            </button>
          ))}
        </div>

        <TicketsTable
          tickets={tickets}
          isLoading={isLoading}
          onDelete={canDelete ? handleDelete : undefined}
        />

        {(data?.totalPaginas ?? 1) > 1 && (
          <div className="flex items-center justify-between mt-4 text-sm">
            <span className="text-gray-500">
              Página {data?.pagina} de {data?.totalPaginas}
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setPagina((p) => Math.max(1, p - 1))}
                disabled={pagina <= 1}
                className="px-3 py-1.5 rounded-lg border border-[var(--color-nex-card-border)] text-nex-text disabled:opacity-40 hover:bg-white/5 transition-colors"
              >
                Anterior
              </button>
              <button
                type="button"
                onClick={() => setPagina((p) => p + 1)}
                disabled={pagina >= (data?.totalPaginas ?? 1)}
                className="px-3 py-1.5 rounded-lg border border-[var(--color-nex-card-border)] text-nex-text disabled:opacity-40 hover:bg-white/5 transition-colors"
              >
                Próxima
              </button>
            </div>
          </div>
        )}
      </motion.div>
    </DashboardLayout>
  )
}
