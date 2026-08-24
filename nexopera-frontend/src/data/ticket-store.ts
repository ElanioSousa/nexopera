import type { Ticket, TicketPriority, TicketStatus } from '@/types'
import {
  fetcher,
  postFetcher,
  patchFetcher,
  deleteFetcher,
} from '@/lib/api'

/**
 * Camada de acesso aos chamados.
 *
 * Antes isto era um store em localStorage. Agora fala com a API, mas mantém
 * de propósito o formato `Ticket` que a UI já usa (status e prioridade em
 * minúsculas), traduzindo de/para os enums do back-end aqui dentro. Assim
 * badges, filtros e cores continuam funcionando sem alteração.
 */

/* ------------------------------------------------------ tradução de enums */

type StatusApi = 'NOVO' | 'EM_ANDAMENTO' | 'AGUARDANDO' | 'RESOLVIDO' | 'FECHADO'
type PrioridadeApi = 'BAIXA' | 'MEDIA' | 'ALTA'

const STATUS_DA_API: Record<StatusApi, TicketStatus> = {
  NOVO: 'novo',
  EM_ANDAMENTO: 'em_andamento',
  AGUARDANDO: 'aguardando',
  RESOLVIDO: 'resolvido',
  FECHADO: 'fechado',
}

const STATUS_PARA_API: Record<TicketStatus, StatusApi> = {
  novo: 'NOVO',
  em_andamento: 'EM_ANDAMENTO',
  aguardando: 'AGUARDANDO',
  resolvido: 'RESOLVIDO',
  fechado: 'FECHADO',
}

const PRIORIDADE_DA_API: Record<PrioridadeApi, TicketPriority> = {
  BAIXA: 'baixa',
  MEDIA: 'media',
  ALTA: 'alta',
}

const PRIORIDADE_PARA_API: Record<TicketPriority, PrioridadeApi> = {
  baixa: 'BAIXA',
  media: 'MEDIA',
  alta: 'ALTA',
}

/* ------------------------------------------------------------- contratos */

interface UsuarioResumo {
  id: string
  nome: string
  email: string
}

export interface ChamadoApi {
  id: number
  titulo: string
  descricao?: string
  status: StatusApi
  prioridade: PrioridadeApi
  prazoSla: string | null
  criadoEm: string
  atualizadoEm: string
  resolvidoEm?: string | null
  fechadoEm?: string | null
  categoria: { id: string; nome: string; cor: string } | null
  solicitante: UsuarioResumo
  responsavel: UsuarioResumo | null
}

/** `Ticket` com os campos extras que só a API tem. */
export interface TicketDetalhado extends Ticket {
  prazoSla: string | null
  categoriaId: string | null
  categoriaCor: string | null
  solicitante: UsuarioResumo
  responsavel: UsuarioResumo | null
  /** true quando o prazo estourou e o chamado ainda está aberto. */
  atrasado: boolean
}

export interface Categoria {
  id: string
  nome: string
  cor: string
}

export interface Interacao {
  id: string
  tipo: 'COMENTARIO' | 'MUDANCA_STATUS' | 'ATRIBUICAO' | 'MUDANCA_PRIORIDADE'
  conteudo: string
  interna: boolean
  criadoEm: string
  autor: UsuarioResumo
}

export interface ListaChamados {
  itens: TicketDetalhado[]
  total: number
  pagina: number
  porPagina: number
  totalPaginas: number
}

export interface FiltrosChamados {
  status?: TicketStatus
  prioridade?: TicketPriority
  categoriaId?: string
  responsavelId?: string
  atribuicao?: 'sem' | 'com'
  busca?: string
  pagina?: number
  porPagina?: number
  ordenar?: 'recentes' | 'antigos' | 'prazo'
}

export interface NewTicketInput {
  title: string
  description: string
  priority: TicketPriority
  categoriaId?: string
  /** Só atendentes podem abrir em nome de outra pessoa. */
  solicitanteId?: string
}

/* ----------------------------------------------------------- conversores */

function paraTicket(c: ChamadoApi): TicketDetalhado {
  const status = STATUS_DA_API[c.status]
  const encerrado = status === 'resolvido' || status === 'fechado'

  return {
    id: c.id,
    title: c.titulo,
    description: c.descricao ?? '',
    status,
    priority: PRIORIDADE_DA_API[c.prioridade],
    category: c.categoria?.nome ?? 'Sem categoria',
    assignee: c.responsavel?.nome,
    createdAt: c.criadoEm,
    updatedAt: c.atualizadoEm,
    prazoSla: c.prazoSla,
    categoriaId: c.categoria?.id ?? null,
    categoriaCor: c.categoria?.cor ?? null,
    solicitante: c.solicitante,
    responsavel: c.responsavel,
    atrasado: !encerrado && !!c.prazoSla && new Date(c.prazoSla) < new Date(),
  }
}

function montarQuery(filtros: FiltrosChamados): string {
  const p = new URLSearchParams()
  if (filtros.status) p.set('status', STATUS_PARA_API[filtros.status])
  if (filtros.prioridade) p.set('prioridade', PRIORIDADE_PARA_API[filtros.prioridade])
  if (filtros.categoriaId) p.set('categoriaId', filtros.categoriaId)
  if (filtros.responsavelId) p.set('responsavelId', filtros.responsavelId)
  if (filtros.atribuicao) p.set('atribuicao', filtros.atribuicao)
  if (filtros.busca) p.set('busca', filtros.busca)
  if (filtros.pagina) p.set('pagina', String(filtros.pagina))
  if (filtros.porPagina) p.set('porPagina', String(filtros.porPagina))
  if (filtros.ordenar) p.set('ordenar', filtros.ordenar)
  const qs = p.toString()
  return qs ? `?${qs}` : ''
}

/* ---------------------------------------------------------------- leitura */

export async function listarChamados(filtros: FiltrosChamados = {}): Promise<ListaChamados> {
  const resposta = await fetcher<{
    itens: ChamadoApi[]
    total: number
    pagina: number
    porPagina: number
    totalPaginas: number
  }>(`/chamados${montarQuery(filtros)}`)

  return { ...resposta, itens: resposta.itens.map(paraTicket) }
}

export async function obterChamado(id: number): Promise<TicketDetalhado> {
  const { chamado } = await fetcher<{ chamado: ChamadoApi }>(`/chamados/${id}`)
  return paraTicket(chamado)
}

export function listarInteracoes(id: number): Promise<Interacao[]> {
  return fetcher<Interacao[]>(`/chamados/${id}/interacoes`)
}

export function listarCategorias(): Promise<Categoria[]> {
  return fetcher<Categoria[]>('/categorias')
}

export interface ResumoChamados {
  total: number
  emAndamento: number
  aguardando: number
  concluidos: number
  atrasados: number
  slaCumprido: number
  porStatus: { status: StatusApi; total: number }[]
  porPrioridade: { prioridade: PrioridadeApi; total: number }[]
}

export function obterResumo(): Promise<ResumoChamados> {
  return fetcher<ResumoChamados>('/chamados/resumo')
}

/* ---------------------------------------------------------------- escrita */

export async function criarChamado(input: NewTicketInput): Promise<TicketDetalhado> {
  const { chamado } = await postFetcher<{ chamado: ChamadoApi }>('/chamados', {
    titulo: input.title,
    descricao: input.description,
    prioridade: PRIORIDADE_PARA_API[input.priority],
    categoriaId: input.categoriaId,
    solicitanteId: input.solicitanteId,
  })
  return paraTicket(chamado)
}

export async function atualizarStatus(
  id: number,
  status: TicketStatus,
): Promise<TicketDetalhado> {
  const { chamado } = await patchFetcher<{ chamado: ChamadoApi }>(`/chamados/${id}`, {
    status: STATUS_PARA_API[status],
  })
  return paraTicket(chamado)
}

export async function atualizarPrioridade(
  id: number,
  prioridade: TicketPriority,
): Promise<TicketDetalhado> {
  const { chamado } = await patchFetcher<{ chamado: ChamadoApi }>(`/chamados/${id}`, {
    prioridade: PRIORIDADE_PARA_API[prioridade],
  })
  return paraTicket(chamado)
}

export async function atribuirResponsavel(
  id: number,
  responsavelId: string | null,
): Promise<TicketDetalhado> {
  const { chamado } = await postFetcher<{ chamado: ChamadoApi }>(
    `/chamados/${id}/atribuir`,
    { responsavelId },
  )
  return paraTicket(chamado)
}

export async function comentar(
  id: number,
  conteudo: string,
  interna = false,
): Promise<Interacao> {
  const { interacao } = await postFetcher<{ interacao: Interacao }>(
    `/chamados/${id}/interacoes`,
    { conteudo, interna },
  )
  return interacao
}

export function excluirChamado(id: number): Promise<void> {
  return deleteFetcher<void>(`/chamados/${id}`)
}

/* ---------------------------------------------------- compatibilidade */

/**
 * O store antigo mantinha um cache em localStorage; o `authService.logout`
 * ainda chama isto. Não há mais cache local — os dados vivem no servidor e o
 * SWR cuida da revalidação —, então a função existe apenas para não quebrar
 * o import. Pode ser removida quando o logout parar de chamá-la.
 */
export function clearTicketCache(): void {
  localStorage.removeItem('nexopera_tickets')
}
