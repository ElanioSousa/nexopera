import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { MessageSquare, X, Send, Minimize2, Maximize2 } from 'lucide-react'
import { Button } from '@/components/ui/Button'

interface Message {
  id: string
  text: string
  from: 'user' | 'agent'
  time: string
}

export function ChatWidget() {
  const [open, setOpen] = useState(false)
  const [minimized, setMinimized] = useState(false)
  const [messages, setMessages] = useState<Message[]>([
    { id: '1', text: 'Olá! Como posso ajudar você hoje?', from: 'agent', time: '09:12' },
  ])
  const [input, setInput] = useState('')
  const ref = useRef<HTMLDivElement>(null)
  const replyTimerRef = useRef<number | null>(null)

  useEffect(() => {
    if (ref.current) ref.current.scrollTop = ref.current.scrollHeight
  }, [messages])

  useEffect(() => {
    return () => {
      if (replyTimerRef.current !== null) window.clearTimeout(replyTimerRef.current)
    }
  }, [])

  const send = () => {
    if (!input.trim()) return
    const userMsg: Message = { id: Date.now().toString(), text: input, from: 'user', time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }
    setMessages((m) => [...m, userMsg])
    setInput('')
    if (replyTimerRef.current !== null) window.clearTimeout(replyTimerRef.current)
    replyTimerRef.current = window.setTimeout(() => {
      setMessages((m) => [...m, { id: (Date.now() + 1).toString(), text: 'Recebi sua mensagem. Nossa equipe retornará em breve.', from: 'agent', time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }])
    }, 800)
  }

  return (
    <div className="fixed bottom-4 right-4 left-4 z-50 flex flex-col items-end gap-3 sm:left-auto">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className={`bg-[var(--color-nex-card)] border border-[var(--color-nex-card-border)] rounded-2xl shadow-2xl w-full sm:w-80 ${minimized ? 'h-14' : 'h-96'} flex flex-col overflow-hidden`}
          >
            <div className="flex items-center justify-between p-3 border-b border-[var(--color-nex-card-border)]">
              <div className="flex items-center gap-2">
                <MessageSquare size={16} className="text-nex-yellow" />
                <span className="font-medium text-sm text-nex-text">Suporte NexOpera</span>
              </div>
              <div className="flex items-center gap-1">
                <button onClick={() => setMinimized((m) => !m)} aria-label={minimized ? 'Expandir chat' : 'Minimizar chat'} className="p-1.5 hover:bg-white/5 rounded-lg">
                  {minimized ? <Maximize2 size={14} /> : <Minimize2 size={14} />}
                </button>
                <button onClick={() => setOpen(false)} aria-label="Fechar chat" className="p-1.5 hover:bg-white/5 rounded-lg">
                  <X size={14} />
                </button>
              </div>
            </div>
            {!minimized && (
              <>
                <div ref={ref} className="flex-1 overflow-y-auto p-3 space-y-3">
                  {messages.map((m) => (
                    <div key={m.id} className={`flex ${m.from === 'user' ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-[75%] rounded-2xl px-3 py-2 text-sm ${m.from === 'user' ? 'bg-nex-yellow text-nex-dark' : 'bg-white/5 text-nex-text'}`}>
                        <p>{m.text}</p>
                        <span className="text-[10px] opacity-60">{m.time}</span>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="p-3 border-t border-[var(--color-nex-card-border)] flex gap-2">
                  <input
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && send()}
                    placeholder="Digite sua mensagem..."
                    aria-label="Mensagem do chat"
                    className="flex-1 px-3 py-2 bg-[var(--color-nex-card)] border border-[var(--color-nex-card-border)] rounded-xl text-sm text-nex-text placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-nex-yellow/40"
                  />
                  <Button size="sm" onClick={send} icon={<Send size={14} />}>Enviar</Button>
                </div>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <button
        onClick={() => setOpen((o) => !o)}
        aria-label={open ? 'Fechar chat de suporte' : 'Abrir chat de suporte'}
        className="bg-nex-yellow text-nex-dark rounded-full p-4 shadow-xl hover:scale-105 transition-transform"
      >
        <MessageSquare size={22} />
      </button>
    </div>
  )
}
