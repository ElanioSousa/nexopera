import { useState } from 'react'
import { motion } from 'framer-motion'
import { Check, MessageCircle, Plug, Webhook } from 'lucide-react'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'

interface Integration {
  id: string
  name: string
  description: string
  icon: 'slack' | 'zap' | 'plug'
  connected: boolean
}

const initialIntegrations: Integration[] = [
  { id: 'i1', name: 'Slack', description: 'Receba notificações de chamados no Slack.', icon: 'slack', connected: true },
  { id: 'i2', name: 'Webhooks', description: 'Envie eventos de chamados para qualquer sistema via webhook.', icon: 'zap', connected: false },
  { id: 'i3', name: 'API Pública', description: 'Integre o NexOpera com seus sistemas via API REST.', icon: 'plug', connected: false },
]

const KEY = 'nexopera_integrations'

function readIntegrations(): Integration[] {
  const raw = localStorage.getItem(KEY)
  if (!raw) return initialIntegrations
  try {
    const stored = JSON.parse(raw) as Integration[]
    return initialIntegrations.map((base) => ({
      ...base,
      connected: stored.find((s) => s.id === base.id)?.connected ?? base.connected,
    }))
  } catch {
    return initialIntegrations
  }
}

const iconMap = { slack: MessageCircle, zap: Webhook, plug: Plug }

export function IntegrationsPage() {
  const [integrations, setIntegrations] = useState<Integration[]>(readIntegrations)

  function toggle(id: string) {
    setIntegrations((current) => {
      const next = current.map((integration) =>
        integration.id === id ? { ...integration, connected: !integration.connected } : integration,
      )
      localStorage.setItem(KEY, JSON.stringify(next))
      return next
    })
  }

  return (
    <DashboardLayout>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}>
        <h1 className="text-2xl font-bold text-nex-text">Integrações</h1>
        <p className="text-gray-500 mt-1">Conecte o NexOpera com suas ferramentas</p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
          {integrations.map((integration, index) => {
            const Icon = iconMap[integration.icon]
            return (
              <Card key={integration.id} delay={index * 0.05}>
                <div className="w-10 h-10 rounded-lg bg-nex-dark flex items-center justify-center text-white mb-4">
                  <Icon size={18} />
                </div>
                <div className="flex items-center gap-2">
                  <h3 className="font-semibold text-nex-text">{integration.name}</h3>
                  {integration.connected && <Check size={14} className="text-green-500" />}
                </div>
                <p className="text-sm text-gray-500 mt-1">{integration.description}</p>
                <Button
                  variant={integration.connected ? 'outline' : 'primary'}
                  size="sm"
                  className="mt-4"
                  onClick={() => toggle(integration.id)}
                >
                  {integration.connected ? 'Desconectar' : 'Conectar'}
                </Button>
              </Card>
            )
          })}
        </div>
      </motion.div>
    </DashboardLayout>
  )
}