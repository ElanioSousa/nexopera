import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { CheckCircle2, FileText, Sparkles, Ticket as TicketIcon } from 'lucide-react'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { TextField } from '@/components/ui/Field'
import { criarChamado } from '@/data/ticket-store'
import { useCategorias, revalidarChamados } from '@/hooks/useDashboard'
import type { TicketPriority } from '@/types'
import { normalizeSingleLine, normalizeText } from '@/lib/validation'
import { ApiError } from '@/lib/api'
import toast from 'react-hot-toast'

const priorityOptions: { value: TicketPriority; label: string }[] = [
  { value: 'alta', label: 'Alta' },
  { value: 'media', label: 'Média' },
  { value: 'baixa', label: 'Baixa' },
]

export function NewTicketPage() {
  const navigate = useNavigate()
  // Categorias agora são por organização e vêm do servidor.
  const { data: categorias, isLoading: carregandoCategorias } = useCategorias()

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [categoriaId, setCategoriaId] = useState('')
  const [priority, setPriority] = useState<TicketPriority>('media')
  const [fieldErrors, setFieldErrors] = useState<{ title?: string; description?: string }>({})
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (categorias?.length && !categoriaId) setCategoriaId(categorias[0].id)
  }, [categorias, categoriaId])

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setError(null)
    setFieldErrors({})

    const cleanTitle = normalizeSingleLine(title, 120)
    const cleanDescription = normalizeText(description, 2000)
    const errors: typeof fieldErrors = {}

    if (cleanTitle.length < 5) errors.title = 'O título deve ter pelo menos 5 caracteres.'
    if (cleanDescription.length < 10)
      errors.description = 'Descreva o problema com pelo menos 10 caracteres.'

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors)
      return
    }

    setSubmitting(true)
    try {
      const chamado = await criarChamado({
        title: cleanTitle,
        description: cleanDescription,
        priority,
        categoriaId: categoriaId || undefined,
      })
      revalidarChamados()
      toast.success(`Chamado #${chamado.id} criado com sucesso!`)
      navigate(`/chamados/${chamado.id}`)
    } catch (err) {
      // O back-end devolve erros campo a campo em 400.
      if (err instanceof ApiError && err.status === 400 && err.fields) {
        setFieldErrors({
          title: err.fields.titulo?.[0],
          description: err.fields.descricao?.[0],
        })
      } else {
        const msg =
          err instanceof ApiError ? err.message : 'Não foi possível abrir o chamado.'
        setError(msg)
        toast.error(msg)
      }
      setSubmitting(false)
    }
  }

  return (
    <DashboardLayout>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.4 }}
        className="max-w-4xl"
      >
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-xl bg-nex-yellow/15 flex items-center justify-center">
            <TicketIcon size={20} className="text-nex-yellow" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-nex-text">Novo Chamado</h1>
            <p className="text-gray-400 text-sm">Crie um chamado em poucos passos</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 mt-6" noValidate>
          {error && (
            <div
              className="bg-red-500/10 border border-red-500/30 text-red-300 text-sm rounded-xl px-4 py-3"
              role="alert"
            >
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card className="lg:col-span-2 p-6">
              <div className="flex items-center gap-2 mb-4">
                <FileText size={18} className="text-nex-yellow" />
                <h2 className="font-semibold text-nex-text">Detalhes do chamado</h2>
              </div>

              <TextField
                id="title"
                label="Título"
                type="text"
                required
                value={title}
                onChange={setTitle}
                placeholder="Ex: Acesso negado ao sistema"
                maxLength={120}
                error={fieldErrors.title}
              />
              <p className="text-xs text-gray-500 mt-1">{title.length}/120</p>

              <div className="mt-5">
                <TextField
                  id="description"
                  label="Descrição"
                  required
                  multiline
                  rows={6}
                  value={description}
                  onChange={setDescription}
                  placeholder="Descreva o problema com o máximo de detalhes possível..."
                  maxLength={2000}
                  error={fieldErrors.description}
                />
                <p className="text-xs text-gray-500 mt-1">{description.length}/2000</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
                <div>
                  <label
                    htmlFor="category"
                    className="block text-sm font-medium text-nex-text mb-1.5"
                  >
                    Categoria
                  </label>
                  <select
                    id="category"
                    value={categoriaId}
                    onChange={(e) => setCategoriaId(e.target.value)}
                    disabled={carregandoCategorias}
                    className="w-full px-3 py-2.5 bg-[var(--color-nex-card)] border border-[var(--color-nex-card-border)] rounded-xl text-sm text-nex-text focus:outline-none focus:ring-2 focus:ring-nex-yellow/40 focus:border-nex-yellow transition-all disabled:opacity-50"
                  >
                    {carregandoCategorias && <option>Carregando...</option>}
                    {categorias?.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.nome}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <span className="block text-sm font-medium text-nex-text mb-1.5">
                    Prioridade
                  </span>
                  <div role="group" className="flex gap-2">
                    {priorityOptions.map((option) => (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() => setPriority(option.value)}
                        aria-pressed={priority === option.value}
                        className={`flex-1 px-3 py-2.5 rounded-xl text-sm font-medium capitalize transition-all border ${
                          priority === option.value
                            ? option.value === 'alta'
                              ? 'bg-red-500/15 text-red-300 border-red-500/30'
                              : option.value === 'media'
                                ? 'bg-nex-yellow/15 text-nex-yellow border-nex-yellow/30'
                                : 'bg-green-500/15 text-green-300 border-green-500/30'
                            : 'bg-white/5 text-gray-400 border-[var(--color-nex-card-border)] hover:border-gray-500 hover:text-white'
                        }`}
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>
                  <p className="text-xs text-gray-500 mt-2">
                    Alta responde em 4h · Média em 24h · Baixa em 72h
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 justify-end mt-8 pt-4 border-t border-[var(--color-nex-card-border)]">
                <Button type="button" variant="ghost" onClick={() => navigate('/dashboard')}>
                  Cancelar
                </Button>
                <Button type="submit" icon={<CheckCircle2 size={18} />} disabled={submitting}>
                  {submitting ? 'Abrindo...' : 'Abrir Chamado'}
                </Button>
              </div>
            </Card>

            <Card className="p-6">
              <div className="flex items-center gap-2 mb-3">
                <Sparkles size={18} className="text-nex-yellow" />
                <h3 className="font-semibold text-nex-text">Dicas rápidas</h3>
              </div>
              <ul className="space-y-3 text-sm text-gray-400">
                <li>• Use um título claro e objetivo</li>
                <li>• Inclua passos para reproduzir o problema</li>
                <li>• Anexe prints quando possível</li>
                <li>• Prioridade Alta para impactos críticos</li>
              </ul>
              <div className="mt-6 p-4 rounded-xl bg-nex-yellow/10 border border-nex-yellow/20">
                <p className="text-xs text-gray-300">
                  O prazo de atendimento é calculado a partir da prioridade escolhida.
                </p>
              </div>
            </Card>
          </div>
        </form>
      </motion.div>
    </DashboardLayout>
  )
}
