import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Bell, CheckCircle2, AlertTriangle, Info, X } from 'lucide-react'

interface Notification {
  id: string
  title: string
  message: string
  time: string
  type: 'info' | 'success' | 'warning'
  read: boolean
}

const mockNotifications: Notification[] = [
  { id: '1', title: 'SLA próximo do vencimento', message: 'Chamado #2458 vence em 2h', time: '10 min atrás', type: 'warning', read: false },
  { id: '2', title: 'Chamado resolvido', message: 'Chamado #2431 foi marcado como resolvido', time: '1h atrás', type: 'success', read: false },
  { id: '3', title: 'Nova atualização', message: 'Sistema atualizado para v2.4', time: '3h atrás', type: 'info', read: true },
]

export function NotificationsPanel() {
  const [open, setOpen] = useState(false)
  const [notifications, setNotifications] = useState<Notification[]>(mockNotifications)

  const unread = notifications.filter((n) => !n.read).length

  const markRead = (id: string) => {
    setNotifications((ns) => ns.map((n) => (n.id === id ? { ...n, read: true } : n)))
  }

  const iconFor = (type: Notification['type']) => {
    if (type === 'success') return <CheckCircle2 size={16} className="text-green-500" />
    if (type === 'warning') return <AlertTriangle size={16} className="text-amber-500" />
    return <Info size={16} className="text-sky-500" />
  }

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        aria-label={`Notificações${unread > 0 ? `, ${unread} não lidas` : ''}`}
        aria-expanded={open}
        className="relative p-2 rounded-lg hover:bg-white/5"
      >
        <Bell size={18} className="text-nex-text" />
        {unread > 0 && (
          <>
            <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />
            <span className="sr-only">{unread} notificações não lidas</span>
          </>
        )}
      </button>

      <AnimatePresence>
        {open && (
          <>
            <div className="fixed inset-0 z-40 bg-black/40 sm:bg-transparent" onClick={() => setOpen(false)} />
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="fixed inset-x-3 top-16 z-50 flex max-h-[calc(100vh-5rem)] flex-col bg-[var(--color-nex-card)] border border-[var(--color-nex-card-border)] rounded-2xl shadow-2xl overflow-hidden sm:absolute sm:inset-x-auto sm:top-auto sm:right-0 sm:left-auto sm:mt-2 sm:w-80"
            >
            <div className="p-4 border-b border-[var(--color-nex-card-border)] flex items-center justify-between shrink-0">
              <h3 className="font-semibold text-nex-text">Notificações</h3>
              <button onClick={() => setOpen(false)} aria-label="Fechar notificações" className="p-1 hover:bg-white/5 rounded">
                <X size={16} />
              </button>
            </div>
            <div className="flex-1 min-h-0 overflow-y-auto">
              {notifications.length === 0 && (
                <p className="p-6 text-sm text-gray-400 text-center">Nenhuma notificação</p>
              )}
              {notifications.map((n) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => markRead(n.id)}
                  className={`w-full text-left p-4 border-b border-[var(--color-nex-card-border)] hover:bg-white/[0.03] cursor-pointer ${n.read ? 'opacity-60' : ''}`}
                >
                  <div className="flex items-start gap-3">
                    <div className="mt-0.5">{iconFor(n.type)}</div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-nex-text">{n.title}</p>
                      <p className="text-xs text-gray-400 mt-0.5">{n.message}</p>
                      <p className="text-[10px] text-gray-500 mt-1">{n.time}</p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}
