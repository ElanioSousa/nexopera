import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Mail, MailCheck } from 'lucide-react'
import { AuthLayout } from '@/components/layout/AuthLayout'
import { Button } from '@/components/ui/Button'
import { TextField } from '@/components/ui/Field'
import { solicitarRecuperacao } from '@/auth/auth-service'
import { isValidEmail, normalizeEmail } from '@/lib/validation'
import { ApiError } from '@/lib/api'

export function EsqueciSenhaPage() {
  const [email, setEmail] = useState('')
  const [erroCampo, setErroCampo] = useState<string | undefined>()
  const [erro, setErro] = useState<string | null>(null)
  const [enviando, setEnviando] = useState(false)
  const [enviado, setEnviado] = useState(false)

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setErro(null)
    setErroCampo(undefined)

    const limpo = normalizeEmail(email)
    if (!limpo || !isValidEmail(limpo)) {
      setErroCampo('Informe um e-mail válido.')
      return
    }

    setEnviando(true)
    try {
      await solicitarRecuperacao(limpo)
      // Sucesso independe de o e-mail existir: o back-end responde 204 nos
      // dois casos, e a tela mostra a mesma coisa. Dizer "e-mail não
      // encontrado" transformaria esta página num verificador de quem
      // trabalha na empresa.
      setEnviado(true)
    } catch (err) {
      const msg =
        err instanceof ApiError && err.status === 429
          ? 'Muitas tentativas. Aguarde alguns minutos.'
          : 'Não foi possível concluir agora. Tente novamente em instantes.'
      setErro(msg)
    } finally {
      setEnviando(false)
    }
  }

  if (enviado) {
    return (
      <AuthLayout
        title="Verifique seu e-mail"
        subtitle="Se houver uma conta com esse endereço, o link já está a caminho"
        footer={
          <Link to="/login" className="text-nex-yellow hover:underline font-medium">
            Voltar para o login
          </Link>
        }
      >
        <div className="text-center space-y-4">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-nex-yellow/15 text-nex-yellow mx-auto">
            <MailCheck size={26} />
          </div>
          <p className="text-sm text-gray-400 leading-relaxed">
            Enviamos um link de redefinição para <strong>{normalizeEmail(email)}</strong>.
            Ele vale por 1 hora e pode ser usado uma única vez.
          </p>
          <p className="text-xs text-gray-500">
            Não chegou? Confira a caixa de spam ou tente novamente em alguns minutos.
          </p>
          <Button
            variant="ghost"
            size="sm"
            className="w-full"
            onClick={() => setEnviado(false)}
          >
            Usar outro e-mail
          </Button>
        </div>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout
      title="Esqueceu a senha?"
      subtitle="Informe seu e-mail e enviaremos um link para criar uma nova"
      footer={
        <Link
          to="/login"
          className="inline-flex items-center gap-1 text-nex-yellow hover:underline font-medium"
        >
          <ArrowLeft size={14} /> Voltar para o login
        </Link>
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
          error={erroCampo}
        />

        <Button type="submit" size="lg" className="w-full" disabled={enviando}>
          {enviando ? 'Enviando...' : 'Enviar link de redefinição'}
        </Button>
      </form>
    </AuthLayout>
  )
}
