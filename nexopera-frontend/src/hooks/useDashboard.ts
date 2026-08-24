import useSWR, { mutate as mutateGlobal } from 'swr'
import type {
  DailyTicketCount,
  DashboardStats,
  PriorityBreakdown,
  StatusBreakdown,
  TicketPriority,
  TicketStatus,
} from '@/types'
import {
  listarChamados,
  obterChamado,
  listarInteracoes,
  listarCategorias,
  obterResumo,
  type FiltrosChamados,
  type ResumoChamados,
} from '@/data/ticket-store'

const STATUS_META: Record<TicketStatus, { label: string; color: string }> = {
  novo: { label: 'Novo', color: '#F5C518' },
  em_andamento: { label: 'Em Andamento', color: '#3B82F6' },
  aguardando: { label: 'Aguardando', color: '#8B5CF6' },
  resolvido: { label: 'Resolvido', color: '#22C55E' },
  fechado: { label: 'Fechado', color: '#6B7280' },
}

const PRIORITY_META: Record<TicketPriority, { label: string; color: string }> = {
  alta: { label: 'Alta', color: '#EF4444' },
  media: { label: 'Média', color: '#F5C518' },
  baixa: { label: 'Baixa', color: '#22C55E' },
}

const STATUS_DA_API: Record<string, TicketStatus> = {
  NOVO: 'novo',
  EM_ANDAMENTO: 'em_andamento',
  AGUARDANDO: 'aguardando',
  RESOLVIDO: 'resolvido',
  FECHADO: 'fechado',
}

const PRIORIDADE_DA_API: Record<string, TicketPriority> = {
  BAIXA: 'baixa',
  MEDIA: 'media',
  ALTA: 'alta',
}

/* ------------------------------------------------------------ dashboard */

/**
 * Os números vêm agregados do servidor (`GET /chamados/resumo`), e não de uma
 * contagem sobre a lista carregada. Isso importa: a lista é paginada, então
 * contar no cliente daria o total da página, não o total real.
 */
export function useResumo() {
  return useSWR<ResumoChamados>('/chamados/resumo', obterResumo, {
    revalidateOnFocus: true,
  })
}

export function useDashboardStats() {
  const { data, error, isLoading } = useResumo()

  const stats: DashboardStats | undefined = data && {
    total: data.total,
    totalGrowth: 0,
    inProgress: data.emAndamento,
    awaitingAction: data.aguardando,
    finished: data.concluidos,
    finishedGrowth: 0,
    delayed: data.atrasados,
    slaCompliance: data.slaCumprido,
    slaGrowth: 0,
  }

  return { data: stats, error, isLoading }
}

export function useStatusBreakdown() {
  const { data, error, isLoading } = useResumo()

  const breakdown: StatusBreakdown[] | undefined =
    data &&
    (Object.keys(STATUS_META) as TicketStatus[]).map((status) => {
      const chave = Object.keys(STATUS_DA_API).find((k) => STATUS_DA_API[k] === status)
      const encontrado = data.porStatus.find((s) => s.status === chave)
      return {
        status,
        label: STATUS_META[status].label,
        count: encontrado?.total ?? 0,
        color: STATUS_META[status].color,
      }
    })

  return { data: breakdown, error, isLoading }
}

export function usePriorityBreakdown() {
  const { data, error, isLoading } = useResumo()

  const breakdown: PriorityBreakdown[] | undefined =
    data &&
    (['alta', 'media', 'baixa'] as TicketPriority[]).map((priority) => {
      const chave = Object.keys(PRIORIDADE_DA_API).find(
        (k) => PRIORIDADE_DA_API[k] === priority,
      )
      const encontrado = data.porPrioridade.find((p) => p.prioridade === chave)
      return {
        priority,
        label: PRIORITY_META[priority].label,
        count: encontrado?.total ?? 0,
        color: PRIORITY_META[priority].color,
      }
    })

  return { data: breakdown, error, isLoading }
}

/**
 * Chamados por dia da semana, calculado sobre os últimos 100 chamados.
 *
 * É uma aproximação: o certo seria um endpoint agregando no banco. Enquanto o
 * volume for pequeno funciona; com milhares de chamados, vira `GET
 * /chamados/serie-temporal` no back-end.
 */
export function useDailyTickets() {
  const { data, error, isLoading } = useSWR('/chamados?serie', () =>
    listarChamados({ porPagina: 100, ordenar: 'recentes' }),
  )

  const dayNames = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb']
  const daily: DailyTicketCount[] | undefined =
    data &&
    (() => {
      const counts = Array.from({ length: 7 }, () => 0)
      data.itens.forEach((t) => {
        counts[new Date(t.createdAt).getDay()]++
      })
      return dayNames.map((day, i) => ({ day, count: counts[i] }))
    })()

  return { data: daily, error, isLoading }
}

/* -------------------------------------------------------------- chamados */

export function useTickets(filtros: FiltrosChamados = {}) {
  // A chave inclui os filtros: mudar de filtro busca no servidor em vez de
  // filtrar no cliente uma lista que está paginada.
  const chave = ['/chamados', JSON.stringify(filtros)] as const
  return useSWR(chave, () => listarChamados(filtros), {
    keepPreviousData: true,
  })
}

/**
 * Lista simples (sem paginacao) para widgets que so precisam dos N mais
 * recentes: cards do dashboard, relatorios. Devolve `Ticket[]` direto, e nao
 * o objeto paginado, para nao forcar `.itens` em cada consumidor.
 */
export function useTicketsRecentes(limite = 50) {
  const { data, error, isLoading } = useSWR(
    ['/chamados/recentes', limite] as const,
    () => listarChamados({ porPagina: limite, ordenar: 'recentes' }),
  )
  return { data: data?.itens, error, isLoading }
}

export function useTicket(id: number | null) {
  return useSWR(id ? `/chamados/${id}` : null, () => obterChamado(id as number))
}

export function useInteracoes(id: number | null) {
  return useSWR(id ? `/chamados/${id}/interacoes` : null, () =>
    listarInteracoes(id as number),
  )
}

export function useCategorias() {
  // Categorias mudam raramente: não revalida a cada foco.
  return useSWR('/categorias', listarCategorias, {
    revalidateOnFocus: false,
    dedupingInterval: 60_000,
  })
}

/* ----------------------------------------------------------- revalidação */

/**
 * Chamar depois de qualquer escrita. Invalida listas, detalhe, histórico e
 * os números do dashboard de uma vez — sem isso o usuário muda o status e o
 * card do dashboard continua mostrando o valor antigo.
 */
export function revalidarChamados(id?: number): void {
  void mutateGlobal(
    (chave) =>
      (Array.isArray(chave) && chave[0] === '/chamados') ||
      (typeof chave === 'string' && chave.startsWith('/chamados')),
    undefined,
    { revalidate: true },
  )
  if (id) {
    void mutateGlobal(`/chamados/${id}`)
    void mutateGlobal(`/chamados/${id}/interacoes`)
  }
}
