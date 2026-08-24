import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Fingerprint, KeyRound, LogOut, Mail, ShieldAlert, ShieldCheck, Timer, UserRound } from 'lucide-react'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { TextField } from '@/components/ui/Field'
import { PasswordStrengthMeter } from '@/components/ui/PasswordStrengthMeter'
import { useAuth } from '@/auth/AuthContext'
import { isValidPassword } from '@/lib/validation'
import toast from 'react-hot-toast'

export function ProfilePage() {
  const { user, alterarSenha, logout } = useAuth()
  const navigate = useNavigate()

  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [passwordError, setPasswordError] = useState<string | null>(null)
  const [passwordFieldErrors, setPasswordFieldErrors] = useState<{ current?: string; new?: string; confirm?: string }>({})
  const [submittingPassword, setSubmittingPassword] = useState(false)

  if (!user) return null

  async function handlePasswordSubmit(event: FormEvent) {
    event.preventDefault()
    setPasswordError(null)
    setPasswordFieldErrors({})

    const errors: typeof passwordFieldErrors = {}
    if (!currentPassword) errors.current = 'Informe a senha atual.'
    const passwordCheck = isValidPassword(newPassword)
    if (!passwordCheck.valid) {
      errors.new = passwordCheck.errors.length > 0 ? passwordCheck.errors[0] : 'A nova senha deve ter pelo menos 8 caracteres.'
    }
    if (newPassword !== confirmPassword) errors.confirm = 'As senhas não coincidem.'

    if (Object.keys(errors).length > 0) {
      setPasswordFieldErrors(errors)
      return
    }

    setSubmittingPassword(true)
    try {
      await alterarSenha(currentPassword, newPassword)
      toast.success('Senha alterada. Faça login novamente.')
      navigate('/login', { replace: true })
    } catch (err) {
      setPasswordError(err instanceof Error ? err.message : 'Erro ao alterar senha.')
    } finally {
      setSubmittingPassword(false)
    }
  }

  return (
    <DashboardLayout>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }} className="max-w-3xl">
        <h1 className="font-display text-3xl font-bold text-nex-text">Meu Perfil</h1>
        <p className="text-gray-400 mt-1">Gerencie a segurança da sua conta</p>

        <Card className="mt-6">
          <div className="flex items-center gap-5">
            <div className="relative">
              <div className="w-16 h-16 rounded-full bg-nex-yellow flex items-center justify-center text-nex-dark font-display text-2xl font-bold">
                {user.name.charAt(0).toUpperCase()}
              </div>
              <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-nex-success border-4 border-[var(--color-nex-card)]" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="font-display text-xl font-bold text-nex-text">{user.name}</h2>
                <Badge variant="novo">{user.role}</Badge>
              </div>
              <p className="text-sm text-gray-400 mt-0.5 flex items-center gap-1.5">
                <Mail size={14} /> {user.email}
              </p>
            </div>
          </div>
        </Card>

        <Card className="mt-6 max-w-md">
          <div className="flex items-center gap-2 mb-4">
            <KeyRound size={18} className="text-nex-yellow" />
            <h3 className="font-display font-semibold text-nex-text">Alterar Senha</h3>
          </div>

          <form onSubmit={handlePasswordSubmit} className="space-y-4" noValidate>
            {passwordError && (
              <div className="bg-nex-error/10 border border-nex-error/30 text-nex-error text-sm rounded-lg px-4 py-3" role="alert">
                {passwordError}
              </div>
            )}

            <TextField
              id="currentPassword"
              label="Senha atual"
              type="password"
              autoComplete="current-password"
              value={currentPassword}
              onChange={setCurrentPassword}
              maxLength={72}
              showPasswordToggle
              error={passwordFieldErrors.current}
            />

            <div>
              <TextField
                id="newPassword"
                label="Nova senha"
                type="password"
                autoComplete="new-password"
                value={newPassword}
                onChange={setNewPassword}
                maxLength={72}
                showPasswordToggle
                error={passwordFieldErrors.new}
              />
              <div className="mt-1.5">
                <PasswordStrengthMeter password={newPassword} />
              </div>
            </div>

            <TextField
              id="confirmPassword"
              label="Confirmar nova senha"
              type="password"
              autoComplete="new-password"
              value={confirmPassword}
              onChange={setConfirmPassword}
              maxLength={72}
              showPasswordToggle
              error={passwordFieldErrors.confirm}
            />

            <p className="text-xs text-gray-500">Ao trocar a senha, todas as suas sessões são encerradas e você precisará entrar novamente.</p>

            <Button type="submit" disabled={submittingPassword}>
              {submittingPassword ? 'Alterando...' : 'Alterar senha'}
            </Button>
          </form>
        </Card>

        <Card className="mt-6">
          <div className="flex items-center gap-2 mb-4">
            <ShieldCheck size={18} className="text-nex-success" />
            <h3 className="font-display font-semibold text-nex-text">Central de Segurança</h3>
            <Badge variant="resolvido">Proteção ativa</Badge>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="flex items-start gap-3 p-3 rounded-xl bg-white/[0.03] border border-[var(--color-nex-card-border)]">
              <Fingerprint size={18} className="text-nex-yellow shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-nex-text">Senha com hash seguro</p>
                <p className="text-xs text-gray-500 mt-0.5">Argon2id no servidor.</p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-3 rounded-xl bg-white/[0.03] border border-[var(--color-nex-card-border)]">
              <ShieldAlert size={18} className="text-nex-warning shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-nex-text">Sessão com expiração</p>
                <p className="text-xs text-gray-500 mt-0.5">Token de acesso expira em 15 minutos, renovado automaticamente.</p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-3 rounded-xl bg-white/[0.03] border border-[var(--color-nex-card-border)]">
              <Timer size={18} className="text-nex-info shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-nex-text">Refresh seguro</p>
                <p className="text-xs text-gray-500 mt-0.5">Cookie httpOnly, fora do alcance de JavaScript.</p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-3 rounded-xl bg-white/[0.03] border border-[var(--color-nex-card-border)]">
              <ShieldCheck size={18} className="text-nex-success shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-nex-text">CSP ativo</p>
                <p className="text-xs text-gray-500 mt-0.5">Política de conteúdo bloqueia scripts e iframes externos.</p>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-[var(--color-nex-card-border)] flex items-center justify-between flex-wrap gap-3">
            <p className="text-xs text-gray-500">
              Recomendado: use senhas fortes e evite reutilizar senhas de outros sites.
            </p>
            <Button variant="outline" icon={<LogOut size={16} />} onClick={logout}>
              Sair da conta
            </Button>
          </div>
        </Card>
      </motion.div>
    </DashboardLayout>
  )
}
