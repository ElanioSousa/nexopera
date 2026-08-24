import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ChevronDown, LogOut, Menu, Moon, Plus, Search, Sun, UserRound } from 'lucide-react'
import { useAuth } from '@/auth/AuthContext'
import { useTheme } from '@/theme/ThemeContext'
import { NotificationsPanel } from '@/components/notifications/NotificationsPanel'

export function Header({ onToggleSidebar }: { onToggleSidebar?: () => void }) {
  const { user, logout } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)
  const [query, setQuery] = useState('')

  if (!user) return null

  function handleLogout() {
    logout()
    navigate('/')
  }

  function handleSearchSubmit(event: FormEvent) {
    event.preventDefault()
    const trimmed = query.trim()
    if (trimmed) {
      navigate(`/chamados/todos?q=${encodeURIComponent(trimmed)}`)
      setQuery('')
    }
  }

  return (
    <header className="flex items-center gap-2 border-b border-[var(--color-nex-card-border)] px-3 py-3 sm:gap-4 sm:px-6 sm:py-4">
      {onToggleSidebar && (
        <button
          onClick={onToggleSidebar}
          aria-label="Abrir menu"
          className="rounded-lg p-2 text-gray-400 transition-colors hover:bg-white/5 lg:hidden"
        >
          <Menu size={20} />
        </button>
      )}
      <div className="max-w-md min-w-0 flex-1">
        <form className="relative" onSubmit={handleSearchSubmit}>
          <Search size={18} className="absolute top-1/2 left-3 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            aria-label="Buscar chamado, usuário, setor"
            placeholder="Buscar"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full min-w-0 rounded-xl border border-[var(--color-nex-card-border)] bg-[var(--color-nex-card)] py-2.5 pr-3 pl-10 text-sm text-nex-text placeholder:text-gray-400 transition-all focus:border-nex-yellow focus:ring-2 focus:ring-nex-yellow/30 focus:outline-none"
          />
        </form>
      </div>

      <div className="ml-auto flex shrink-0 items-center gap-1 sm:gap-2">
        <button
          onClick={toggleTheme}
          className="hidden shrink-0 rounded-full border border-[var(--color-nex-card-border)] p-2 text-gray-400 transition-colors hover:bg-gray-50 sm:block"
          aria-label={theme === 'dark' ? 'Ativar tema claro' : 'Ativar tema escuro'}
          title={theme === 'dark' ? 'Tema claro' : 'Tema escuro'}
        >
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        <NotificationsPanel />

        <div className="relative shrink-0">
          <button
            onClick={() => setMenuOpen((open) => !open)}
            className="flex items-center gap-3 rounded-full border-l border-[var(--color-nex-card-border)] py-1 pr-1 pl-2 transition-colors hover:bg-gray-50 sm:pr-2 sm:pl-3"
            aria-label="Menu do usuário"
            aria-expanded={menuOpen}
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-nex-yellow text-sm font-semibold text-nex-dark">
              {user.name.charAt(0)}
            </div>
            <div className="hidden text-left md:block">
              <p className="text-sm font-medium text-nex-text">{user.name}</p>
              <p className="text-xs text-gray-500">{user.email}</p>
            </div>
            <ChevronDown size={16} className="hidden text-gray-500 sm:block" />
          </button>

          {menuOpen && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setMenuOpen(false)} />
              <div className="absolute right-0 z-50 mt-2 w-[min(14rem,calc(100vw-1.5rem))] rounded-xl border border-[var(--color-nex-card-border)] bg-[var(--color-nex-card)] py-2 shadow-2xl backdrop-blur-xl">
                <div className="border-b border-[var(--color-nex-card-border)] px-4 py-2">
                  <p className="text-sm font-medium text-nex-text">{user.name}</p>
                  <p className="text-xs text-gray-500">{user.email}</p>
                </div>
                <Link
                  to="/perfil"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-2 px-4 py-2.5 text-sm text-nex-muted transition-colors hover:bg-gray-50"
                >
                  <UserRound size={16} /> Meu Perfil
                </Link>
                <button
                  onClick={handleLogout}
                  className="flex w-full items-center gap-2 px-4 py-2.5 text-sm text-nex-error transition-colors hover:bg-nex-error/10"
                >
                  <LogOut size={16} /> Sair da conta
                </button>
              </div>
            </>
          )}
        </div>

        <Link
          to="/chamados/novo"
          aria-label="Novo Chamado"
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-nex-yellow p-2.5 text-sm font-semibold text-nex-dark transition-colors hover:bg-nex-yellow-dark sm:px-4 sm:py-2"
        >
          <Plus size={18} />
          <span className="hidden sm:inline">Novo Chamado</span>
        </Link>
      </div>
    </header>
  )
}
