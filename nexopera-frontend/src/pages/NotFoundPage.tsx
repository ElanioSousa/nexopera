import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Logo } from '@/components/ui/Logo'

export function NotFoundPage() {
  return (
    <div className="min-h-screen bg-nex-dark flex flex-col items-center justify-center px-6">
      <Logo inverted />
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="text-center mt-8"
      >
        <h1 className="text-6xl font-bold text-nex-yellow">404</h1>
        <p className="text-white text-lg mt-4">Página não encontrada</p>
        <p className="text-gray-400 text-sm mt-2">O endereço que você tentou acessar não existe.</p>
        <Link
          to="/"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-nex-yellow px-6 py-3 text-base font-semibold text-nex-dark transition-colors hover:bg-nex-yellow-dark"
        >
          Voltar ao início
        </Link>
      </motion.div>
    </div>
  )
}