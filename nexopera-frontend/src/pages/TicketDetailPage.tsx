import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { AlertTriangle, ArrowLeft, Lock, Send } from 'lucide-react'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { Badge } from '@/components/ui/Badge'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { useTicket, useInteracoes, revalidarChamados } from '@/hooks/useDashboard'
import {
  atualizarStatus,
  atribuirResponsavel,
  comentar,
  type Interacao,
} from '@/data/ticket-store'
import { fetcher } from '@/lib/api'
import { useAuth } from '@/auth/AuthContext'
import { hasPermission, Permission, Role } from '@/auth/permissions'
import { formatDateTime, priorityLabels, statusLabels } from '@/lib/ticket-utils'
import type { TicketStatus } from '@/types'
import toast from 'react-hot-toast'
import useSWR from 'swr'

const statusOptions: TicketStatus[] = [
  'novo',
  'em_andamento',
  'aguardando',
  'resolvido',
  'fechado',
]

interface UsuarioResumo {
  id: string
  nome: string
  papel: 'CLIENTE' | 'TECNICO' | 'ADMIN' | 'SUPER_ADMIN'
  ativo: boolean
}

const TIPO_LABEL: Record<Interacao['tipo'], string> = {
  COMENTARIO: 'Comentário',
  MUDANCA_STATUS: 'Status alterado',
  ATRIBUICAO: 'Atribuição',
  MUDANCA_PRIORIDADE: 'Prioridade alterada',
}

export function TicketDetailPage() {
  const { id } = useParams<{ id: string }>()
  const { user } = useAuth()
  const canUpdate = hasPermission(user, Permission.TICKET_UPDATE)
  const ehAtendente = user?.role === Role.ADMIN || user?.role === Role.COORD

  const ticketId = Number(id)
  const validId = Number.isInteger(ticketId) && ticketId > 0 ? ticketId : null

  const { data: ticket, isLoading, error } = useTicket(validId)
  const { data: interacoes } = useInteracoes(validId)

  // Lista de técnicos para o seletor de responsável — só atendentes veem.
  const { data: tecnicos } = useSWR(
    ehAtendente ? '/admin/usuarios' : null,
    () => fetcher<UsuarioResumo[]>('/admin/usuarios'),
    { revalidateOnFocus: false },
  )

  const [status, setStatus] = useState<TicketStatus>('novo')
  const [responsavelId, setResponsavelId] = useState<string>('')
  const [comentario, setComentario] = useState('')
  const [interna, setInterna] = useState(false)
  const [updating, setUpdating] = useState(false)
  const [enviando, setEnviando] = useState(false)

  useEffect(() => {
    if (ticket) {
      setStatus(ticket.status)
      setResponsavelId(ticket.responsavel?.id ?? '')
    }
  }, [ticket])

  async function handleStatusUpdate() {
    if (!validId || !ticket || status === ticket.status) return
    setUpdating(true)
    try {
      await atualizarStatus(validId, status)
      revalidarChamados(validId)
      toast.success('Status atualizado.')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Não foi possível atualizar.')
    } finally {
      setUpdating(false)
    }
  }

  async function handleAtribuir(novoId: string) {
    if (!validId) return
    setResponsavelId(novoId)
    try {
      await atribuirResponsavel(validId, novoId || null)
      revalidarChamados(validId)
      toast.success(novoId ? 'Chamado atribuído.' : 'Atribuição removida.')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Não foi possível atribuir.')
      setResponsavelId(ticket?.responsavel?.id ?? '')
    }
  }

  async function handleComentar() {
    if (!validId || !comentario.trim()) return
    setEnviando(true)
    try {
      await comentar(validId, comentario.trim(), interna)
      setComentario('')
      setInterna(false)
      revalidarChamados(validId)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Não foi possível comentar.')
    } finally {
      setEnviando(false)
    }
  }

  const naoEncontrado = !isLoading && (!validId || !ticket || !!error)

  return (
    <DashboardLayout>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}>
        <Link
          to="/chamados/todos"
          className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-nex-text transition-colors"
        >
          <ArrowLeft size={16} /> Voltar para chamados
        </Link>

        {isLoading ? (
          <Card className="mt-6">
            <div className="h-6 w-1/3 bg-white/5 rounded animate-pulse mb-4" />
            <div className="h-4 w-2/3 bg-white/5 rounded animate-pulse" />
          </Card>
        ) : naoEncontrado ? (
          <Card className="mt-6">
            <div className="text-center py-10">
              <h1 className="text-xl font-bold text-nex-text">Chamado não encontrado</h1>
              <p className="text-gray-500 text-sm mt-2">
                O chamado não existe ou você não tem acesso a ele.
              </p>
              <Link
                to="/chamados/todos"
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-[var(--color-nex-card-border)] px-3 py-1.5 text-sm text-[var(--color-nex-text)] transition-colors hover:bg-white/5 mt-4"
              >
                Ver todos os chamados
              </Link>
            </div>
          </Card>
        ) : (
          ticket && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">
              <div className="lg:col-span-2 space-y-6">
                <Card>
                  <div className="flex items-start justify-between gap-4 flex-wrap">
                    <div>
                      <div className="flex items-center gap-3 flex-wrap">
                        <h1 className="text-xl font-bold text-nex-text">
                          #{ticket.id} — {ticket.title}
                        </h1>
                        <Badge variant={ticket.status}>{statusLabels[ticket.status]}</Badge>
                        {ticket.atrasado && (
                          <span className="inline-flex items-center gap-1 text-xs font-medium text-red-300 bg-red-500/10 border border-red-500/30 rounded-lg px-2 py-1">
                            <AlertTriangle size={12} /> Fora do prazo
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-gray-400 mt-1">
                        Aberto por {ticket.solicitante.nome} em{' '}
                        {formatDateTime(ticket.createdAt)}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6 text-sm">
                    <div>
                      <p className="text-gray-400 text-xs">Categoria</p>
                      <p className="font-medium text-nex-text mt-0.5">{ticket.category}</p>
                    </div>
                    <div>
                      <p className="text-gray-400 text-xs">Prioridade</p>
                      <p className="mt-0.5">
                        <Badge variant={ticket.priority}>
                          {priorityLabels[ticket.priority]}
                        </Badge>
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-400 text-xs">Responsável</p>
                      <p className="font-medium text-nex-text mt-0.5">
                        {ticket.responsavel?.nome ?? 'Não atribuído'}
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-400 text-xs">Prazo</p>
                      <p
                        className={`font-medium mt-0.5 ${
                          ticket.atrasado ? 'text-red-300' : 'text-nex-text'
                        }`}
                      >
                        {ticket.prazoSla ? formatDateTime(ticket.prazoSla) : '—'}
                      </p>
                    </div>
                  </div>

                  <div className="mt-6">
                    <h3 className="text-sm font-semibold text-nex-text mb-2">Descrição</h3>
                    <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-wrap">
                      {ticket.description}
                    </p>
                  </div>
                </Card>

                {/* -------------------------------------------- conversa */}
                <Card>
                  <h3 className="text-sm font-semibold text-nex-text mb-4">
                    Interações {interacoes ? `(${interacoes.length})` : ''}
                  </h3>

                  <div className="space-y-4 max-h-[28rem] overflow-y-auto pr-1">
                    {!interacoes?.length && (
                      <p className="text-sm text-gray-500">
                        Nenhuma interação ainda. Comece a conversa abaixo.
                      </p>
                    )}

                    {interacoes?.map((i) =>
                      i.tipo === 'COMENTARIO' ? (
                        <div
                          key={i.id}
                          className={`rounded-xl px-4 py-3 border ${
                            i.interna
                              ? 'bg-nex-yellow/5 border-nex-yellow/25'
                              : 'bg-white/5 border-[var(--color-nex-card-border)]'
                          }`}
                        >
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-sm font-medium text-nex-text">
                              {i.autor.nome}
                            </span>
                            {i.interna && (
                              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-nex-yellow">
                                <Lock size={10} /> nota interna
                              </span>
                            )}
                            <span className="text-xs text-nex-muted ml-auto">
                              {formatDateTime(i.criadoEm)}
                            </span>
                          </div>
                          <p className="text-sm text-gray-600 mt-1.5 whitespace-pre-wrap">
                            {i.conteudo}
                          </p>
                        </div>
                      ) : (
                        // Eventos automáticos ficam discretos, como linha de log.
                        <div key={i.id} className="flex gap-3 items-start pl-1">
                          <div className="w-1.5 h-1.5 rounded-full bg-gray-500 mt-2 shrink-0" />
                          <div>
                            <p className="text-xs text-gray-400">
                              <span className="font-medium text-gray-300">
                                {TIPO_LABEL[i.tipo]}
                              </span>{' '}
                              · {i.conteudo}
                            </p>
                            <p className="text-[11px] text-nex-muted">
                              {i.autor.nome} · {formatDateTime(i.criadoEm)}
                            </p>
                          </div>
                        </div>
                      ),
                    )}
                  </div>

                  <div className="mt-5 pt-4 border-t border-[var(--color-nex-card-border)]">
                    <label htmlFor="comentario" className="sr-only">
                      Escrever comentário
                    </label>
                    <textarea
                      id="comentario"
                      rows={3}
                      value={comentario}
                      onChange={(e) => setComentario(e.target.value)}
                      placeholder={
                        interna
                          ? 'Nota visível apenas para a equipe...'
                          : 'Escreva uma resposta...'
                      }
                      maxLength={5000}
                      className="w-full px-3 py-2.5 bg-[var(--color-nex-card)] border border-[var(--color-nex-card-border)] rounded-xl text-sm text-nex-text focus:outline-none focus:ring-2 focus:ring-nex-yellow/40 focus:border-nex-yellow transition-all resize-y"
                    />

                    <div className="flex items-center justify-between gap-3 mt-2 flex-wrap">
                      {ehAtendente && (
                        <label className="flex items-center gap-2 text-sm text-gray-400 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={interna}
                            onChange={(e) => setInterna(e.target.checked)}
                            className="rounded border-gray-500"
                          />
                          Nota interna (o solicitante não vê)
                        </label>
                      )}
                      <Button
                        size="sm"
                        className="ml-auto"
                        icon={<Send size={16} />}
                        disabled={enviando || !comentario.trim()}
                        onClick={handleComentar}
                      >
                        {enviando ? 'Enviando...' : 'Enviar'}
                      </Button>
                    </div>
                  </div>
                </Card>
              </div>

              {/* ------------------------------------------------ ações */}
              <div className="lg:col-span-1 space-y-6">
                {canUpdate && (
                  <Card>
                    <h3 className="text-sm font-semibold text-nex-text mb-4">
                      Atualizar Status
                    </h3>
                    <label
                      htmlFor="ticket-status"
                      className="block text-sm font-medium text-nex-text mb-1.5"
                    >
                      Novo status
                    </label>
                    <select
                      id="ticket-status"
                      value={status}
                      onChange={(e) => setStatus(e.target.value as TicketStatus)}
                      className="w-full px-3 py-2.5 bg-[var(--color-nex-card)] border border-[var(--color-nex-card-border)] rounded-xl text-sm text-nex-text focus:outline-none focus:ring-2 focus:ring-nex-yellow/40 focus:border-nex-yellow transition-all"
                    >
                      {statusOptions.map((option) => (
                        <option key={option} value={option}>
                          {statusLabels[option]}
                        </option>
                      ))}
                    </select>
                    <Button
                      className="w-full mt-3"
                      size="sm"
                      disabled={updating || status === ticket.status}
                      onClick={handleStatusUpdate}
                    >
                      {updating ? 'Salvando...' : 'Salvar status'}
                    </Button>
                  </Card>
                )}

                {ehAtendente && (
                  <Card>
                    <h3 className="text-sm font-semibold text-nex-text mb-4">Responsável</h3>
                    <label htmlFor="responsavel" className="sr-only">
                      Atribuir responsável
                    </label>
                    <select
                      id="responsavel"
                      value={responsavelId}
                      onChange={(e) => handleAtribuir(e.target.value)}
                      className="w-full px-3 py-2.5 bg-[var(--color-nex-card)] border border-[var(--color-nex-card-border)] rounded-xl text-sm text-nex-text focus:outline-none focus:ring-2 focus:ring-nex-yellow/40 focus:border-nex-yellow transition-all"
                    >
                      <option value="">Não atribuído</option>
                      {tecnicos
                        ?.filter(
                          (t) =>
                            t.ativo && (t.papel === 'TECNICO' || t.papel === 'ADMIN'),
                        )
                        .map((t) => (
                          <option key={t.id} value={t.id}>
                            {t.nome}
                          </option>
                        ))}
                    </select>
                    <p className="text-xs text-gray-500 mt-2">
                      Atribuir um chamado novo move automaticamente para "Em Andamento".
                    </p>
                  </Card>
                )}
              </div>
            </div>
          )
        )}
      </motion.div>
    </DashboardLayout>
  )
}
