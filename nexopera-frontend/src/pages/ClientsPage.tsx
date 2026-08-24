import { useEffect, useState, type FormEvent } from 'react'
import { motion } from 'framer-motion'
import { Copy, Search, UserPlus, X } from 'lucide-react'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { TextField } from '@/components/ui/Field'
import { fetcher, postFetcher, ApiError } from '@/lib/api'
import { normalizeSingleLine, normalizeEmail, isValidEmail } from '@/lib/validation'
import toast from 'react-hot-toast'

type Papel = 'CLIENTE' | 'TECNICO' | 'ADMIN'

interface Usuario {
  id: string
  nome: string
  email: string
  papel: Papel
  ativo: boolean
  precisaTrocarSenha: boolean
  ultimoLogin: string | null
  criadoEm: string
}

const papelLabels: Record<Papel, string> = { CLIENTE: 'Cliente', TECNICO: 'Técnico', ADMIN: 'Administrador' }
const papelBadge: Record<Papel, 'novo' | 'em_andamento' | 'aguardando'> = {
  ADMIN: 'novo',
  TECNICO: 'em_andamento',
  CLIENTE: 'aguardando',
}

export function ClientsPage() {
  const [users, setUsers] = useState<Usuario[]>([])
  const [loading, setLoading] = useState(true)
  const [query, setQuery] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [form, setForm] = useState({ nome: '', email: '', papel: 'CLIENTE' as Papel })
  const [fieldErrors, setFieldErrors] = useState<{ nome?: string; email?: string }>({})
  const [senhaProvisoria, setSenhaProvisoria] = useState<string | null>(null)

  useEffect(() => {
    fetcher<Usuario[]>('/admin/usuarios')
      .then(setUsers)
      .catch((err) => toast.error(err instanceof ApiError ? err.message : 'Erro ao carregar usuários.'))
      .finally(() => setLoading(false))
  }, [])

  const filtered = users.filter(
    (user) =>
      user.nome.toLowerCase().includes(query.toLowerCase()) || user.email.toLowerCase().includes(query.toLowerCase()),
  )

  function openModal() {
    setForm({ nome: '', email: '', papel: 'CLIENTE' })
    setFieldErrors({})
    setModalOpen(true)
  }

  async function handleCreate(event: FormEvent) {
    event.preventDefault()
    const cleanName = normalizeSingleLine(form.nome, 120)
    const cleanEmail = normalizeEmail(form.email)
    const errors: typeof fieldErrors = {}

    if (cleanName.length < 3) errors.nome = 'Informe o nome completo.'
    if (!cleanEmail) errors.email = 'Informe o e-mail.'
    else if (!isValidEmail(cleanEmail)) errors.email = 'Informe um e-mail válido.'

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors)
      return
    }

    setSubmitting(true)
    try {
      const result = await postFetcher<{ usuario: Usuario; senhaProvisoria: string }>('/admin/usuarios', {
        nome: cleanName,
        email: cleanEmail,
        papel: form.papel,
      })
      setUsers((current) => [result.usuario, ...current])
      setModalOpen(false)
      setSenhaProvisoria(result.senhaProvisoria)
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : 'Erro ao criar usuário.')
    } finally {
      setSubmitting(false)
    }
  }

  function copySenha() {
    if (!senhaProvisoria) return
    navigator.clipboard.writeText(senhaProvisoria).then(() => toast.success('Senha copiada.'))
  }

  return (
    <DashboardLayout>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}>
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-2xl font-bold text-nex-text">Clientes / Usuários</h1>
            <p className="text-gray-500 mt-1">{loading ? 'Carregando...' : `${filtered.length} usuários`}</p>
          </div>
          <div className="flex w-full flex-wrap items-center gap-3 sm:w-auto">
            <div className="relative min-w-0 flex-1 sm:flex-none">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                aria-label="Buscar usuários"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Buscar usuário..."
                className="w-full sm:w-72 pl-9 pr-3 py-2 bg-[var(--color-nex-card)] border border-[var(--color-nex-card-border)] rounded-xl text-sm text-nex-text placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-nex-yellow/40 focus:border-nex-yellow transition-all"
              />
            </div>
            <Button icon={<UserPlus size={18} />} onClick={openModal}>
              Novo Usuário
            </Button>
          </div>
        </div>

        <div className="mt-6 space-y-3 sm:hidden">
          {filtered.map((user) => (
            <Card key={user.id} className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 shrink-0 rounded-full bg-nex-dark text-white flex items-center justify-center text-xs font-semibold">
                  {user.nome.charAt(0)}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-nex-text truncate">{user.nome}</p>
                  <p className="text-xs text-gray-500 truncate">{user.email}</p>
                </div>
              </div>
              <div className="flex items-center justify-between gap-2 mt-3">
                <div className="flex items-center gap-2 flex-wrap">
                  <Badge variant={papelBadge[user.papel]}>{papelLabels[user.papel]}</Badge>
                  <Badge variant={user.ativo ? 'resolvido' : 'fechado'}>{user.ativo ? 'Ativo' : 'Inativo'}</Badge>
                </div>
                <span className="shrink-0 text-xs text-gray-500">{new Date(user.criadoEm).toLocaleDateString('pt-BR')}</span>
              </div>
            </Card>
          ))}
          {!loading && filtered.length === 0 && (
            <p className="text-gray-500 text-sm text-center py-8">
              {query ? `Nenhum usuário encontrado para "${query}".` : 'Nenhum usuário cadastrado.'}
            </p>
          )}
        </div>

        <Card className="mt-6 overflow-hidden p-0 hidden sm:block">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-gray-400 border-b border-[var(--color-nex-card-border)]">
                  <th scope="col" className="px-5 py-3 font-medium">Nome</th>
                  <th scope="col" className="px-5 py-3 font-medium">E-mail</th>
                  <th scope="col" className="px-5 py-3 font-medium">Perfil</th>
                  <th scope="col" className="px-5 py-3 font-medium">Status</th>
                  <th scope="col" className="px-5 py-3 font-medium">Criado em</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((user) => (
                  <tr key={user.id} className="border-b border-[var(--color-nex-card-border)] hover:bg-white/5 transition-colors">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-nex-dark text-white flex items-center justify-center text-xs font-semibold">
                          {user.nome.charAt(0)}
                        </div>
                        <span className="font-medium text-nex-text">{user.nome}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3 text-gray-500">{user.email}</td>
                    <td className="px-5 py-3">
                      <Badge variant={papelBadge[user.papel]}>{papelLabels[user.papel]}</Badge>
                    </td>
                    <td className="px-5 py-3">
                      <Badge variant={user.ativo ? 'resolvido' : 'fechado'}>{user.ativo ? 'Ativo' : 'Inativo'}</Badge>
                    </td>
                    <td className="px-5 py-3 text-gray-500">
                      {new Date(user.criadoEm).toLocaleDateString('pt-BR')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!loading && filtered.length === 0 && (
              <p className="text-gray-500 text-sm text-center py-8">
                {query ? `Nenhum usuário encontrado para "${query}".` : 'Nenhum usuário cadastrado.'}
              </p>
            )}
          </div>
        </Card>
      </motion.div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60" onClick={() => setModalOpen(false)} />
          <form
            onSubmit={handleCreate}
            noValidate
            className="relative w-full max-w-md rounded-2xl border border-[var(--color-nex-card-border)] bg-[var(--color-nex-card)] p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-nex-text">Novo Usuário</h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Fechar"
                className="p-1.5 hover:bg-white/5 rounded-lg"
              >
                <X size={16} />
              </button>
            </div>

            <div className="space-y-4">
              <TextField
                id="modal-name"
                label="Nome completo"
                type="text"
                required
                value={form.nome}
                onChange={(value) => setForm((f) => ({ ...f, nome: value }))}
                placeholder="Nome do usuário"
                maxLength={120}
                error={fieldErrors.nome}
              />
              <TextField
                id="modal-email"
                label="E-mail"
                type="email"
                required
                value={form.email}
                onChange={(value) => setForm((f) => ({ ...f, email: value }))}
                placeholder="usuario@empresa.com"
                error={fieldErrors.email}
              />
              <div>
                <label htmlFor="modal-papel" className="block text-sm font-medium text-nex-text mb-1.5">
                  Perfil
                </label>
                <select
                  id="modal-papel"
                  value={form.papel}
                  onChange={(e) => setForm((f) => ({ ...f, papel: e.target.value as Papel }))}
                  className="w-full px-3 py-2.5 bg-[var(--color-nex-card)] border border-[var(--color-nex-card-border)] rounded-xl text-sm text-nex-text focus:outline-none focus:ring-2 focus:ring-nex-yellow/40 focus:border-nex-yellow transition-all"
                >
                  {(Object.keys(papelLabels) as Papel[]).map((papel) => (
                    <option key={papel} value={papel}>
                      {papelLabels[papel]}
                    </option>
                  ))}
                </select>
              </div>
              <p className="text-xs text-gray-500">
                Uma senha provisória é gerada automaticamente e exibida uma única vez após a criação.
              </p>
            </div>

            <div className="flex items-center gap-3 justify-end mt-6 pt-4 border-t border-[var(--color-nex-card-border)]">
              <Button type="button" variant="ghost" size="sm" onClick={() => setModalOpen(false)}>
                Cancelar
              </Button>
              <Button type="submit" size="sm" disabled={submitting}>
                {submitting ? 'Criando...' : 'Criar usuário'}
              </Button>
            </div>
          </form>
        </div>
      )}

      {senhaProvisoria && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60" onClick={() => setSenhaProvisoria(null)} />
          <div className="relative w-full max-w-sm rounded-2xl border border-[var(--color-nex-card-border)] bg-[var(--color-nex-card)] p-6 shadow-2xl text-center">
            <h3 className="font-semibold text-nex-text">Usuário criado</h3>
            <p className="text-xs text-gray-500 mt-2">
              Repasse esta senha provisória ao usuário. Ela não será exibida novamente.
            </p>
            <div className="mt-4 flex items-center gap-2 bg-[var(--color-nex-card-border)]/20 border border-[var(--color-nex-card-border)] rounded-xl px-4 py-3">
              <code className="flex-1 text-sm font-mono text-nex-text break-all">{senhaProvisoria}</code>
              <button
                type="button"
                onClick={copySenha}
                aria-label="Copiar senha"
                className="p-1.5 rounded-lg hover:bg-white/10 text-gray-400"
              >
                <Copy size={16} />
              </button>
            </div>
            <Button className="w-full mt-5" onClick={() => setSenhaProvisoria(null)}>
              Concluir
            </Button>
          </div>
        </div>
      )}
    </DashboardLayout>
  )
}
