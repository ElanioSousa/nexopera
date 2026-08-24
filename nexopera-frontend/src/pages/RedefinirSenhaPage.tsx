import { useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import { ShieldCheck } from 'lucide-react'
import { AuthLayout } from '@/components/layout/AuthLayout'
import { Button } from '@/components/ui/Button'
import { TextField } from '@/components/ui/Field'
import { PasswordStrengthMeter } from '@/components/ui/PasswordStrengthMeter'
import { redefinirSenha } from '@/auth/auth-service'
import { ApiError } from '@/lib/api'
import toast from 'react-hot-toast'

/**
 * Redefinição via link enviado por e-mail.
 *
 * O token vem na query string. Ao concluir, o back-end revoga todas as
 * sessões e não cria uma nova — o usuário entra com a senha que acabou de
 * definir, o que também confirma que ele a memorizou.
 */
export function RedefinirSenhaPage() {
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token') ?? ''
  const navigate = useNavigate()

  const [novaSenha, setNovaSenha] = useState('')
  const [confirmacao, setConfirmacao] = useState('')
  const [erroCampo, setErroCampo] = useState<string | undefined>()
  const [erro, setErro] = useState<string | null>(null)
  const [enviando, setEnviando] = useState(false)

  // Sem token não há o que redefinir. Manda para o pedido de link.
  if (!token) {
    return <Navigate to="/esqueci-senha" replace />
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setErro(null)
    setErroCampo(undefined)

    if (novaSenha !== confirmacao) {
      setErro('A confirmação não confere com a nova senha.')
      return
    }

    setEnviando(true)
    try {
      await redefinirSenha(token, novaSenha)
      toast.success('Senha redefinida! Entre com a senha nova.')
      navigate('/login', { replace: true })
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.status === 400 && err.fields?.novaSenha) {
          setErroCampo(err.fields.novaSenha[0])
          setEnviando(false)
          return
        }
        // 400 sem campos = link inválido, expirado ou já usado.
        setErro(
          err.status === 400
            ? 'Este link não é mais válido. Solicite um novo.'
            : err.status === 429
              ? 'Muitas tentativas. Aguarde alguns minutos.'
              : err.message,
        )
      } else {
        setErro('Não foi possível redefinir a senha.')
      }
    } finally {
      setEnviando(false)
    }
  }

  return (
    <AuthLayout
      title="Criar nova senha"
      subtitle="Escolha uma senha que você não use em outro serviço"
      footer={
        <>
          O link expirou?{' '}
          <Link to="/esqueci-senha" className="text-nex-yellow hover:underline font-medium">
            Pedir outro
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {erro && (
          <div
            className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-4 py-3"
            role="alert"
          >
            {erro}
          </div>
        )}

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
            icon={<ShieldCheck size={16} />}
            showPasswordToggle
            error={erroCampo}
          />
          {novaSenha && <PasswordStrengthMeter password={novaSenha} />}
        </div>

        <TextField
          id="confirmacao"
          label="Confirme a nova senha"
          type="password"
          autoComplete="new-password"
          required
          value={confirmacao}
          onChange={setConfirmacao}
          placeholder="••••••••"
          icon={<ShieldCheck size={16} />}
          showPasswordToggle
        />

        <p className="text-xs text-gray-400">
          Use ao menos 10 caracteres, com maiúscula, minúscula e número. Todas as
          sessões abertas serão encerradas.
        </p>

        <Button type="submit" size="lg" className="w-full" disabled={enviando}>
          {enviando ? 'Salvando...' : 'Redefinir senha'}
        </Button>
      </form>
    </AuthLayout>
  )
}
