import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { Save } from 'lucide-react'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'

interface NotificationSettings {
  email: boolean
  push: boolean
  slaAlerts: boolean
  weeklyDigest: boolean
}

const KEY = 'nexopera_settings'
const defaults: NotificationSettings = { email: true, push: true, slaAlerts: true, weeklyDigest: false }

function readSettings(): NotificationSettings {
  const raw = localStorage.getItem(KEY)
  if (!raw) return defaults
  try {
    return { ...defaults, ...JSON.parse(raw) }
  } catch {
    return defaults
  }
}

export function SettingsPage() {
  const [settings, setSettings] = useState<NotificationSettings>(readSettings)
  const [saved, setSaved] = useState(false)
  const savedTimerRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (savedTimerRef.current !== null) window.clearTimeout(savedTimerRef.current)
    }
  }, [])

  function update(key: keyof NotificationSettings, value: boolean) {
    setSettings((current) => ({ ...current, [key]: value }))
    setSaved(false)
  }

  function handleSave() {
    localStorage.setItem(KEY, JSON.stringify(settings))
    setSaved(true)
    if (savedTimerRef.current !== null) window.clearTimeout(savedTimerRef.current)
    savedTimerRef.current = window.setTimeout(() => setSaved(false), 2500)
  }

  const toggles: { key: keyof NotificationSettings; label: string; description: string }[] = [
    { key: 'email', label: 'Notificações por e-mail', description: 'Receba atualizações dos chamados no seu e-mail.' },
    { key: 'push', label: 'Notificações push', description: 'Alertas em tempo real sobre novos chamados.' },
    { key: 'slaAlerts', label: 'Alertas de SLA', description: 'Avisos quando prazos de SLA estão próximos.' },
    { key: 'weeklyDigest', label: 'Resumo semanal', description: 'Resumo com os principais indicadores da semana.' },
  ]

  return (
    <DashboardLayout>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }} className="max-w-2xl">
        <h1 className="text-2xl font-bold text-nex-text">Configurações</h1>
        <p className="text-gray-500 mt-1">Preferências de notificação e do sistema</p>

        <Card className="mt-6">
          <h3 className="text-sm font-semibold text-nex-text mb-4">Notificações</h3>
          <div className="divide-y divide-gray-50">
            {toggles.map((toggle) => (
              <div key={toggle.key} className="flex items-center justify-between py-3">
                <div>
                  <p className="text-sm font-medium text-nex-text">{toggle.label}</p>
                  <p className="text-xs text-gray-400 mt-0.5">{toggle.description}</p>
                </div>
                <button
                  type="button"
                  onClick={() => update(toggle.key, !settings[toggle.key])}
                  aria-pressed={settings[toggle.key]}
                  aria-label={toggle.label}
                  className={`relative w-11 h-6 rounded-full transition-colors shrink-0 ${
                    settings[toggle.key] ? 'bg-nex-yellow' : 'bg-gray-300'
                  }`}
                >
                  <span
                    className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-all ${
                      settings[toggle.key] ? 'left-[22px]' : 'left-0.5'
                    }`}
                  />
                </button>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between mt-4 pt-4 border-t border-[var(--color-nex-card-border)]">
            <p className="text-xs text-gray-400">Preferências salvas localmente neste navegador.</p>
            <Button icon={<Save size={16} />} onClick={handleSave} size="sm">
              {saved ? 'Salvo!' : 'Salvar'}
            </Button>
          </div>
        </Card>
      </motion.div>
    </DashboardLayout>
  )
}