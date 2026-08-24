import { NavLink } from 'react-router-dom'
import { BarChart3, BookOpen, LayoutDashboard, Plug, Settings, Ticket, UserRound, Users } from 'lucide-react'
import { Logo } from '@/components/ui/Logo'

const menuItems = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/chamados/meus', label: 'Meus Chamados', icon: Ticket },
  { to: '/chamados/todos', label: 'Todos os Chamados', icon: Ticket },
  { to: '/base-conhecimento', label: 'Base de Conhecimento', icon: BookOpen },
  { to: '/clientes', label: 'Clientes/Usuários', icon: Users },
  { to: '/relatorios', label: 'Relatórios', icon: BarChart3 },
]

const generalItems = [
  { to: '/perfil', label: 'Meu Perfil', icon: UserRound },
  { to: '/configuracoes', label: 'Configurações', icon: Settings },
  { to: '/integracoes', label: 'Integrações', icon: Plug },
]

function navLinkClass({ isActive }: { isActive: boolean }) {
  return `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-colors ${
    isActive ? 'bg-nex-yellow text-nex-dark font-medium shadow-sm shadow-nex-yellow/30' : 'text-nex-muted hover:bg-nex-yellow/10 hover:text-nex-text'
  }`
}

export function Sidebar({ onClose }: { onClose?: () => void }) {
  return (
    <aside className="flex h-full w-64 shrink-0 flex-col border-r border-[var(--color-nex-card-border)] bg-[var(--color-nex-gray-light)]">
      <div className="p-6">
        <Logo />
      </div>

      <nav className="flex-1 space-y-6 overflow-y-auto px-4">
        <div>
          <p className="mb-2 px-3 text-xs font-semibold uppercase tracking-wide text-gray-400">Menu</p>
          <div className="space-y-1">
            {menuItems.map((item) => (
              <NavLink key={item.to} to={item.to} onClick={onClose} className={navLinkClass}>
                {({ isActive }) => (
                  <>
                    <item.icon size={18} className={isActive ? 'text-nex-dark' : 'text-gray-400'} />
                    {item.label}
                  </>
                )}
              </NavLink>
            ))}
          </div>
        </div>

        <div>
          <p className="mb-2 px-3 text-xs font-semibold uppercase tracking-wide text-gray-400">Geral</p>
          <div className="space-y-1">
            {generalItems.map((item) => (
              <NavLink key={item.to} to={item.to} onClick={onClose} className={navLinkClass}>
                {({ isActive }) => (
                  <>
                    <item.icon size={18} className={isActive ? 'text-nex-dark' : 'text-gray-400'} />
                    {item.label}
                  </>
                )}
              </NavLink>
            ))}
          </div>
        </div>
      </nav>

      <div className="relative m-4 overflow-hidden rounded-2xl bg-nex-dark p-4 text-white">
        <div className="pointer-events-none absolute -right-6 -bottom-6 h-24 w-24 rounded-full bg-nex-yellow/20 blur-2xl" />
        <p className="relative text-sm font-semibold">Baixe nosso app</p>
        <p className="relative mt-1 text-xs text-gray-400">Acesse chamados de qualquer lugar</p>
      </div>
    </aside>
  )
}
