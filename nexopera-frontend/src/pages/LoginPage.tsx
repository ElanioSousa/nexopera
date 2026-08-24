import { useRef, useState, type FormEvent } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { Lock, Mail } from 'lucide-react'
import { AuthLayout } from '@/components/layout/AuthLayout'
import { Button } from '@/components/ui/Button'
import { TextField } from '@/components/ui/Field'
import { useAuth } from '@/auth/AuthContext'
import { isValidEmail, normalizeEmail } from '@/lib/validation'
import toast from 'react-hot-toast'

export function LoginPage() {
  const { login, isAuthenticated } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as { from?: string } | null)?.from ?? '/dashboard'

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fieldErrors, setFieldErrors] = useState<{ email?: string }>({})
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const redirectedRef = useRef(false)

  if (isAuthenticated && !redirectedRef.current) {
    return <Navigate to="/dashboard" replace />
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setError(null)
    setFieldErrors({})

    const cleanEmail = normalizeEmail(email)
    if (!cleanEmail) {
      setFieldErrors({ email: 'Informe seu e-mail.' })
      return
    }
    if (!isValidEmail(cleanEmail)) {
      setFieldErrors({ email: 'Informe um e-mail válido.' })
      return
    }
    if (!password) {
      setError('Informe sua senha.')
      return
    }

    setSubmitting(true)
    try {
      const result = await login(cleanEmail, password)
      redirectedRef.current = true
      if (result.mustChangePassword) {
        navigate('/trocar-senha', { replace: true })
        return
      }
      toast.success('Login realizado com sucesso!')
      navigate(from, { replace: true })
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Erro ao entrar.'
      setError(msg)
      toast.error(msg)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthLayout
      title="Entrar"
      subtitle="Acesse sua conta para gerenciar chamados"
      footer={
        <div className="space-y-2">
          <div>
            <Link
              to="/esqueci-senha"
              className="text-nex-yellow hover:underline font-medium"
            >
              Esqueci minha senha
            </Link>
          </div>
          <div>
            Não tem uma conta?{' '}
            <Link to="/register" className="text-nex-yellow hover:underline font-medium">
              Saiba como obter acesso
            </Link>
          </div>
        </div>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-4 py-3" role="alert">
            {error}
          </div>
        )}

        <TextField
          id="email"
          label="E-mail"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={setEmail}
          placeholder="voce@empresa.com"
          icon={<Mail size={16} />}
          error={fieldErrors.email}
        />

        <TextField
          id="password"
          label="Senha"
          type="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={setPassword}
          placeholder="••••••••"
          icon={<Lock size={16} />}
          showPasswordToggle
        />

        <Button type="submit" size="lg" className="w-full" disabled={submitting}>
          {submitting ? 'Entrando...' : 'Entrar'}
        </Button>

      </form>
    </AuthLayout>
  )
}
