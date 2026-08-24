import { Link, Navigate } from 'react-router-dom'
import { Mail, ShieldCheck } from 'lucide-react'
import { AuthLayout } from '@/components/layout/AuthLayout'
import { Button } from '@/components/ui/Button'
import { useAuth } from '@/auth/AuthContext'

export function RegisterPage() {
  const { isAuthenticated } = useAuth()

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />
  }

  return (
    <AuthLayout
      title="Acesso por convite"
      subtitle="Contas são criadas por um administrador"
      footer={
        <>
          Já tem uma conta?{' '}
          <Link to="/login" className="text-nex-yellow hover:underline font-medium">
            Entrar
          </Link>
        </>
      }
    >
      <div className="space-y-5 text-center">
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-nex-yellow/15 text-nex-yellow mx-auto">
          <ShieldCheck size={26} />
        </div>
        <p className="text-sm text-gray-300 leading-relaxed">
          Por segurança, não existe cadastro público. Um administrador cria sua conta e você recebe uma senha
          provisória para o primeiro acesso.
        </p>
        <a
          href="mailto:admin@nexopera.com"
          className="inline-flex items-center justify-center gap-2 text-sm text-gray-300 hover:text-white transition-colors"
        >
          <Mail size={16} /> admin@nexopera.com
        </a>
        <Link to="/login" className="block">
          <Button size="lg" className="w-full">
            Ir para o login
          </Button>
        </Link>
      </div>
    </AuthLayout>
  )
}
