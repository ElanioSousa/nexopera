import { useState, type FormEvent } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { Lock } from 'lucide-react'
import { AuthLayout } from '@/components/layout/AuthLayout'
import { Button } from '@/components/ui/Button'
import { TextField } from '@/components/ui/Field'
import { PasswordStrengthMeter } from '@/components/ui/PasswordStrengthMeter'
import { useAuth } from '@/auth/AuthContext'
import { isValidPassword } from '@/lib/validation'
import toast from 'react-hot-toast'

export function TrocarSenhaPage() {
  const { pendingPasswordChange, trocarSenha } = useAuth()
  const navigate = useNavigate()

  const [senhaAtual, setSenhaAtual] = useState('')
  const [novaSenha, setNovaSenha] = useState('')
  const [confirmar, setConfirmar] = useState('')
  const [fieldErrors, setFieldErrors] = useState<{ senhaAtual?: string; novaSenha?: string; confirmar?: string }>({})
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  if (!pendingPasswordChange) {
    return <Navigate to="/login" replace />
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setError(null)
    setFieldErrors({})

    const errors: typeof fieldErrors = {}
    if (!senhaAtual) errors.senhaAtual = 'Informe a senha provisória recebida.'
    const check = isValidPassword(novaSenha)
    if (!check.valid) errors.novaSenha = check.errors[0] ?? 'Senha muito fraca.'
    if (novaSenha === senhaAtual) errors.novaSenha = 'A nova senha precisa ser diferente da atual.'
    if (novaSenha !== confirmar) errors.confirmar = 'As senhas não coincidem.'

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors)
      return
    }

    setSubmitting(true)
    try {
      await trocarSenha(senhaAtual, novaSenha)
      toast.success('Senha alterada. Faça login com a nova senha.')
      navigate('/login', { replace: true })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao trocar a senha.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthLayout title="Defina uma nova senha" subtitle="Primeiro acesso: troque a senha provisória antes de continuar" footer={null}>
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-4 py-3" role="alert">
            {error}
          </div>
        )}

        <TextField
          id="senhaAtual"
          label="Senha provisória"
          type="password"
          autoComplete="current-password"
          required
          value={senhaAtual}
          onChange={setSenhaAtual}
          placeholder="Senha recebida do administrador"
          icon={<Lock size={16} />}
          showPasswordToggle
          error={fieldErrors.senhaAtual}
        />

        <div>
          <TextField
            id="novaSenha"
            label="Nova senha"
            type="password"
            autoComplete="new-password"
            required
            value={novaSenha}
            onChange={setNovaSenha}
            placeholder="Mínimo 10 caracteres"
            maxLength={72}
            icon={<Lock size={16} />}
            showPasswordToggle
            error={fieldErrors.novaSenha}
          />
          <div className="mt-1.5">
            <PasswordStrengthMeter password={novaSenha} />
          </div>
        </div>

        <TextField
          id="confirmar"
          label="Confirmar nova senha"
          type="password"
          autoComplete="new-password"
          required
          value={confirmar}
          onChange={setConfirmar}
          placeholder="Repita a senha"
          maxLength={72}
          icon={<Lock size={16} />}
          showPasswordToggle
          error={fieldErrors.confirmar}
        />

        <Button type="submit" size="lg" className="w-full" disabled={submitting}>
          {submitting ? 'Salvando...' : 'Trocar senha e continuar'}
        </Button>
      </form>
    </AuthLayout>
  )
}
