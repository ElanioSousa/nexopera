import { useEffect, useRef, useState, type ComponentType, type CSSProperties, type FormEvent, type ReactNode } from 'react'
import { motion, animate, useInView } from 'framer-motion'
import {
  Activity,
  ArrowRight,
  BarChart3,
  Bell,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Clock,
  Plug,
  Quote,
  Sparkles,
  Star,
  Ticket,
  Users,
} from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Logo } from '@/components/ui/Logo'
import { Badge } from '@/components/ui/Badge'
import { mockFeatures, mockProcessSteps, mockTicketHistory } from '@/data/mock'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '@/auth/AuthContext'
import { isValidEmail, normalizeEmail } from '@/lib/validation'

const iconMap: Record<string, ComponentType<{ size?: number; className?: string; style?: CSSProperties }>> = {
  ticket: Ticket,
  users: Users,
  activity: Activity,
  book: BookOpen,
  clock: Clock,
  'bar-chart': BarChart3,
  bell: Bell,
  plug: Plug,
}

const ease: [number, number, number, number] = [0.22, 1, 0.36, 1]

function FadeIn({
  children,
  delay = 0,
  y = 28,
  className = '',
}: {
  children: ReactNode
  delay?: number
  y?: number
  className?: string
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 0.7, delay, ease }}
      className={className}
    >
      {children}
    </motion.div>
  )
}

function SectionHeading({
  eyebrow,
  title,
  subtitle,
}: {
  eyebrow: string
  title: ReactNode
  subtitle?: string
}) {
  return (
    <div className="max-w-2xl mx-auto text-center mb-16">
      <FadeIn>
        <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-nex-yellow bg-nex-yellow/10 border border-nex-yellow/20 rounded-full px-4 py-1.5">
          <Sparkles size={13} />
          {eyebrow}
        </span>
      </FadeIn>
      <FadeIn delay={0.08}>
        <h2 className="font-display text-3xl lg:text-4xl font-bold text-nex-dark mt-5 leading-tight">{title}</h2>
      </FadeIn>
      {subtitle && (
        <FadeIn delay={0.16}>
          <p className="text-gray-500 mt-4 leading-relaxed">{subtitle}</p>
        </FadeIn>
      )}
    </div>
  )
}

function AnimatedCounter({ value, suffix = '' }: { value: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true, margin: '-40px' })
  const [display, setDisplay] = useState(0)

  useEffect(() => {
    if (!inView) return
    const controls = animate(0, value, {
      duration: 1.6,
      ease: 'easeOut',
      onUpdate: (v) => setDisplay(Math.round(v)),
    })
    return () => controls.stop()
  }, [inView, value])

  return (
    <span ref={ref}>
      {display}
      {suffix}
    </span>
  )
}

const navLinks = [
  { href: '#recursos', label: 'Recursos' },
  { href: '#como-funciona', label: 'Como funciona' },
  { href: '#demonstracao', label: 'Demonstração' },
  { href: '#depoimentos', label: 'Depoimentos' },
]

export function LandingPage() {
  const { login, isAuthenticated } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 12)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  async function handleLogin(event: FormEvent) {
    event.preventDefault()
    setError(null)
    const cleanEmail = normalizeEmail(email)
    if (!cleanEmail || !isValidEmail(cleanEmail)) {
      setError('Informe um e-mail válido.')
      return
    }
    setSubmitting(true)
    try {
      const result = await login(cleanEmail, password)
      navigate(result.mustChangePassword ? '/trocar-senha' : '/dashboard')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao entrar.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-white overflow-x-clip">
      {/* ─── Navbar ─────────────────────────────────────────────── */}
      <nav
        className={`fixed top-0 inset-x-0 z-50 backdrop-blur-xl transition-all duration-300 ${
          scrolled ? 'bg-white/85 border-b border-gray-200/70 shadow-sm' : 'bg-white/40 border-b border-transparent'
        }`}
      >
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <div className="bg-nex-dark px-3 py-1.5 rounded-lg">
              <Logo inverted />
            </div>
          </Link>

          <div className="hidden lg:flex items-center gap-8">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="text-sm text-gray-600 hover:text-nex-dark transition-colors font-medium"
              >
                {link.label}
              </a>
            ))}
          </div>

          <div className="flex items-center gap-3">
            {isAuthenticated ? (
              <Link to="/dashboard">
                <Button size="sm">Acessar Painel</Button>
              </Link>
            ) : (
              <>
                <Link to="/login" className="text-sm text-gray-600 hover:text-nex-dark transition-colors font-medium">
                  Entrar
                </Link>
                <Link to="/register">
                  <Button size="sm">Criar conta</Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* ─── Hero ───────────────────────────────────────────────── */}
      <section className="relative bg-nex-dark pt-32 pb-24 lg:pt-40 lg:pb-32 overflow-hidden">
        <div
          className="absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              'linear-gradient(to right, #fff 1px, transparent 1px), linear-gradient(to bottom, #fff 1px, transparent 1px)',
            backgroundSize: '56px 56px',
            maskImage: 'radial-gradient(ellipse 80% 60% at 50% 0%, #000 40%, transparent 100%)',
          }}
        />
        <div className="absolute inset-0">
          <div className="absolute -top-48 -right-32 w-[560px] h-[560px] rounded-full bg-nex-yellow/25 blur-[140px]" />
          <div className="absolute top-1/3 -left-40 w-[480px] h-[480px] rounded-full bg-indigo-500/25 blur-[140px]" />
          <div className="absolute bottom-0 right-1/4 w-[400px] h-[300px] rounded-full bg-purple-500/15 blur-[120px]" />
        </div>

        <div className="relative max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <div>
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease }}
            >
              <span className="inline-flex items-center gap-2 text-xs font-semibold text-nex-yellow bg-nex-yellow/10 border border-nex-yellow/20 rounded-full px-4 py-1.5">
                <Sparkles size={13} />
                Plataforma de gestão de chamados
              </span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 28 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.08, ease }}
              className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold text-white leading-[1.06] mt-6"
            >
              Gestão de chamados{' '}
              <span className="text-nex-yellow">
                simples e poderosa
              </span>
              <br />
              para equipes que entregam.
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 28 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.16, ease }}
              className="text-gray-300 text-lg mt-6 leading-relaxed max-w-xl"
            >
              Centralize chamados, monitore SLAs em tempo real e entregue com previsibilidade. 
              Plataforma feita para suporte técnico e atendimento ao cliente.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 28 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.24, ease }}
              className="flex items-center gap-4 mt-8 flex-wrap"
            >
              <Link to="/register">
                <Button size="lg" icon={<ArrowRight size={18} />}>
                  Criar conta gratuita
                </Button>
              </Link>
              <Link
                to="/login"
                className="inline-flex items-center gap-2 border border-white/20 rounded-xl px-5 py-3 text-white hover:bg-white/5 transition-colors text-sm font-medium"
              >
                Entrar <ChevronRight size={16} />
              </Link>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.4 }}
              className="flex items-center gap-6 mt-10 flex-wrap"
            >
              <div className="flex items-center gap-2">
                <div className="flex -space-x-2">
                  {['#F5C518', '#8B5CF6', '#22C55E', '#3B82F6'].map((color, i) => (
                    <div
                      key={i}
                      className="w-8 h-8 rounded-full border-2 border-nex-dark flex items-center justify-center text-[10px] font-bold text-white"
                      style={{ backgroundColor: color }}
                    >
                      {['PM', 'AC', 'JL', 'MS'][i]}
                    </div>
                  ))}
                </div>
                <span className="text-sm text-gray-400">
                  +2.400 equipes já utilizam
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="flex gap-0.5">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} size={14} className="fill-nex-yellow text-nex-yellow" />
                  ))}
                </div>
                <span className="text-sm text-gray-400">4.9/5</span>
              </div>
            </motion.div>
          </div>

          {/* Login card */}
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.2, ease }}
            className="relative"
          >
            <motion.div
              animate={{ y: [0, -12, 0] }}
              transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute -top-8 -left-6 hidden md:flex items-center gap-2 bg-white rounded-xl shadow-xl px-4 py-3 z-10"
            >
              <div className="w-2.5 h-2.5 rounded-full bg-green-500" />
              <div>
                <p className="text-xs font-semibold text-nex-dark">SLA cumprido</p>
                <p className="text-[10px] text-gray-400">92% neste mês</p>
              </div>
            </motion.div>

            <motion.div
              animate={{ y: [0, 10, 0] }}
              transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
              className="absolute -bottom-6 -right-4 hidden md:flex items-center gap-2 bg-white rounded-xl shadow-xl px-4 py-3 z-10"
            >
              <div className="w-8 h-8 rounded-lg bg-green-100 flex items-center justify-center">
                <CheckCircle2 size={16} className="text-green-600" />
              </div>
              <div>
                <p className="text-xs font-semibold text-nex-dark">Chamado #2458</p>
                <p className="text-[10px] text-gray-400">resolvido em 42 min</p>
              </div>
            </motion.div>

            <div className="relative bg-white/10 backdrop-blur-xl border border-white/15 rounded-3xl p-8 shadow-2xl">
              <div className="text-center mb-6">
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-nex-yellow mb-4">
                  <Logo inverted />
                </div>
                <h2 className="font-display text-xl font-bold text-white">Acesse sua conta</h2>
                <p className="text-sm text-gray-400 mt-1">Entre para gerenciar seus chamados</p>
              </div>

              <form onSubmit={handleLogin} className="space-y-4">
                {error && (
                  <div role="alert" className="bg-red-500/10 border border-red-500/40 text-red-300 text-xs rounded-lg px-3 py-2.5">
                    {error}
                  </div>
                )}

                <div>
                  <label htmlFor="hero-email" className="block text-xs font-medium text-gray-300 mb-1.5">
                    E-mail
                  </label>
                  <input
                    id="hero-email"
                    type="email"
                    placeholder="voce@empresa.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value.replace(/\s/g, ''))}
                    className="w-full px-4 py-3 bg-nex-dark rounded-xl text-white text-sm border border-white/10 focus:outline-none focus:border-nex-yellow focus:ring-2 focus:ring-nex-yellow/20 transition-all placeholder:text-gray-500"
                  />
                </div>

                <div>
                  <label htmlFor="hero-password" className="block text-xs font-medium text-gray-300 mb-1.5">
                    Senha
                  </label>
                  <input
                    id="hero-password"
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-4 py-3 bg-nex-dark rounded-xl text-white text-sm border border-white/10 focus:outline-none focus:border-nex-yellow focus:ring-2 focus:ring-nex-yellow/20 transition-all placeholder:text-gray-500"
                  />
                </div>

                <Button type="submit" size="lg" className="w-full" disabled={submitting}>
                  {submitting ? 'Entrando...' : 'Entrar'}
                </Button>

                <p className="text-center text-xs text-gray-500">
                  Acesso apenas por convite — contas são criadas por um administrador.
                </p>
              </form>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ─── Stats bar ──────────────────────────────────────────── */}
      <section className="border-b border-gray-100 bg-white">
        <div className="max-w-7xl mx-auto px-6 py-14 grid grid-cols-2 lg:grid-cols-4 gap-10">
          {[
            { value: 128, suffix: 'k', label: 'Chamados resolvidos' },
            { value: 92, suffix: '%', label: 'SLA cumprido' },
            { value: 45, suffix: 's', label: 'Tempo médio de resposta' },
            { value: 24, suffix: '/7', label: 'Suporte disponível' },
          ].map((stat, index) => (
            <FadeIn key={stat.label} delay={index * 0.08} className="text-center">
              <p className="font-display text-4xl lg:text-5xl font-bold text-nex-dark">
                <AnimatedCounter value={stat.value} suffix={stat.suffix} />
              </p>
              <p className="text-sm text-gray-500 mt-2">{stat.label}</p>
            </FadeIn>
          ))}
        </div>
      </section>

      {/* ─── Features ───────────────────────────────────────────── */}
      <section id="recursos" className="py-24 bg-gray-50">
        <div className="max-w-7xl mx-auto px-6">
          <SectionHeading
            eyebrow="Recursos"
            title={
              <>
                Tudo que sua equipe precisa,{' '}
                <span className="text-nex-yellow">em um só lugar</span>
              </>
            }
            subtitle="Ferramentas completas para abrir, acompanhar e resolver chamados com agilidade."
          />

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {mockFeatures.map((feature, index) => {
              const Icon = iconMap[feature.icon] ?? Ticket
              return (
                <motion.div
                  key={feature.id}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-60px' }}
                  transition={{ duration: 0.55, delay: (index % 4) * 0.08, ease }}
                  whileHover={{ y: -6 }}
                  className="group relative bg-white rounded-2xl p-6 border border-gray-100 shadow-sm hover:shadow-xl hover:shadow-gray-200/60 transition-all duration-300 overflow-hidden"
                >
                  <div
                    className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                    style={{ background: `radial-gradient(160px circle at 30% 0%, ${feature.color}12, transparent 70%)` }}
                  />
                  <div
                    className="relative w-12 h-12 rounded-xl flex items-center justify-center mb-4 transition-transform duration-300 group-hover:scale-110"
                    style={{ backgroundColor: `${feature.color}15` }}
                  >
                    <Icon size={22} style={{ color: feature.color }} />
                  </div>
                  <h3 className="relative font-display font-semibold text-nex-dark text-lg">{feature.title}</h3>
                  <p className="relative text-sm text-gray-500 mt-2 leading-relaxed">{feature.description}</p>
                </motion.div>
              )
            })}
          </div>
        </div>
      </section>

      {/* ─── How it works ───────────────────────────────────────── */}
      <section id="como-funciona" className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <SectionHeading
            eyebrow="Como funciona"
            title={
              <>
                Do problema à solução em{' '}
                <span className="text-nex-yellow">quatro passos</span>
              </>
            }
            subtitle="Um fluxo simples e transparente para sua equipe e seus clientes."
          />

          <div className="relative">
            <div className="hidden lg:block absolute top-8 left-[12%] right-[12%] h-0.5 bg-nex-yellow/40" />
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-6">
              {mockProcessSteps.map((step, index) => (
                <motion.div
                  key={step.step}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-60px' }}
                  transition={{ duration: 0.6, delay: index * 0.12, ease }}
                  className="relative text-center"
                >
                  <motion.div
                    whileHover={{ scale: 1.1, rotate: 3 }}
                    className="relative w-16 h-16 mx-auto rounded-2xl bg-nex-yellow flex items-center justify-center font-display text-xl font-bold text-nex-dark shadow-lg shadow-nex-yellow/30"
                  >
                    {step.step}
                  </motion.div>
                  <h4 className="font-display font-semibold text-nex-dark text-lg mt-5">{step.title}</h4>
                  <p className="text-sm text-gray-500 mt-2 max-w-[220px] mx-auto leading-relaxed">{step.description}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ─── Demo / Ticket preview ──────────────────────────────── */}
      <section id="demonstracao" className="py-24 bg-nex-dark relative overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute top-0 right-0 w-[400px] h-[400px] rounded-full bg-nex-yellow/15 blur-[120px]" />
          <div className="absolute bottom-0 left-0 w-[400px] h-[400px] rounded-full bg-indigo-500/15 blur-[120px]" />
        </div>

        <div className="relative max-w-7xl mx-auto px-6">
          <div className="max-w-2xl mx-auto text-center mb-16">
            <FadeIn>
              <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-nex-yellow bg-nex-yellow/10 border border-nex-yellow/20 rounded-full px-4 py-1.5">
                <Ticket size={13} />
                Demonstração
              </span>
            </FadeIn>
            <FadeIn delay={0.08}>
              <h2 className="font-display text-3xl lg:text-4xl font-bold text-white mt-5 leading-tight">
                Abertura de chamado, <span className="text-nex-yellow">sem fricção</span>
              </h2>
            </FadeIn>
            <FadeIn delay={0.16}>
              <p className="text-gray-400 mt-4 leading-relaxed">
                Formulário inteligente, acompanhamento em tempo real e histórico completo em uma única tela.
              </p>
            </FadeIn>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-5xl mx-auto">
            <FadeIn>
              <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-8 shadow-2xl">
                <h3 className="font-display font-semibold text-white text-lg mb-6">Tela de Abertura</h3>
                <div className="space-y-5">
                  {[
                    { label: 'Categoria', value: 'Suporte Técnico' },
                    { label: 'Prioridade', value: 'Alta' },
                    { label: 'Título', value: 'Erro ao acessar o sistema' },
                  ].map((field) => (
                    <div key={field.label}>
                      <label className="block text-xs text-gray-400 mb-1.5">{field.label}</label>
                      <div className="px-4 py-3 bg-nex-dark rounded-xl text-sm text-gray-300 border border-white/5">
                        {field.value}
                      </div>
                    </div>
                  ))}
                  <div>
                    <label className="block text-xs text-gray-400 mb-1.5">Descrição</label>
                    <div className="px-4 py-3 bg-nex-dark rounded-xl text-sm text-gray-400 border border-white/5 h-20 leading-relaxed">
                      Descreva o problema detalhadamente...
                    </div>
                  </div>
                  <div className="border-2 border-dashed border-white/10 rounded-xl p-6 text-center">
                    <p className="text-sm text-gray-500">Arraste arquivos ou clique para anexar</p>
                  </div>
                </div>
              </div>
            </FadeIn>

            <FadeIn delay={0.12}>
              <div className="bg-white rounded-3xl shadow-2xl p-8">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="font-display font-semibold text-nex-dark text-lg">#2458</h3>
                  <Badge variant="em_andamento">Em Andamento</Badge>
                </div>

                <div className="grid grid-cols-2 gap-4 text-sm mb-6">
                  <div>
                    <p className="text-gray-400 text-xs">Categoria</p>
                    <p className="font-medium text-nex-dark mt-0.5">Suporte Técnico</p>
                  </div>
                  <div>
                    <p className="text-gray-400 text-xs">Prioridade</p>
                    <p className="mt-0.5">
                      <Badge variant="alta">Alta</Badge>
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-400 text-xs">Responsável</p>
                    <p className="font-medium text-nex-dark mt-0.5">Ana Costa</p>
                  </div>
                  <div>
                    <p className="text-gray-400 text-xs">Abertura</p>
                    <p className="font-medium text-nex-dark mt-0.5">17/08/2026</p>
                  </div>
                </div>

                <h4 className="text-sm font-semibold text-nex-dark mb-4">Histórico</h4>
                <div className="space-y-5">
                  {mockTicketHistory.map((entry) => (
                    <div key={entry.id} className="flex gap-3">
                      <div className="w-2 h-2 rounded-full bg-nex-yellow mt-1.5 shrink-0" />
                      <div>
                        <p className="text-sm font-medium text-nex-dark">{entry.label}</p>
                        <p className="text-xs text-gray-400">{entry.description}</p>
                        <p className="text-xs text-gray-300 mt-0.5">
                          {entry.timestamp} · {entry.user}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </FadeIn>
          </div>
        </div>
      </section>

      {/* ─── Testimonials ───────────────────────────────────────── */}
      <section id="depoimentos" className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <SectionHeading
            eyebrow="Depoimentos"
            title={
              <>
                Quem usa, <span className="text-nex-yellow">recomenda</span>
              </>
            }
            subtitle="Equipes de suporte de diversos segmentos já melhoraram seus resultados com o NexOpera."
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                quote:
                  'Reduzimos o tempo de resposta em 40% desde que começamos a usar. O fluxo é muito mais organizado.',
                name: 'Rafael Torres',
                role: 'Coordenador de TI',
                initials: 'RT',
                color: '#3B82F6',
              },
              {
                quote:
                  'O acompanhamento de SLA mudou completamente nossa relação com clientes. Transparência total.',
                name: 'Juliana Ferreira',
                role: 'Gerente de Sucesso do Cliente',
                initials: 'JF',
                color: '#8B5CF6',
              },
              {
                quote:
                  'Interface linda e intuitiva. A equipe inteira adotou sem precisar de treinamento extenso.',
                name: 'Marcos Silva',
                role: 'Head de Operações',
                initials: 'MS',
                color: '#22C55E',
              },
            ].map((testimonial, index) => (
              <motion.div
                key={testimonial.name}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 0.6, delay: index * 0.1, ease }}
                whileHover={{ y: -6 }}
                className="bg-gray-50 rounded-2xl p-7 border border-gray-100 hover:shadow-lg hover:bg-white transition-all duration-300"
              >
                <div className="flex items-center justify-between">
                  <Quote size={28} className="text-nex-yellow" />
                  <div className="flex gap-0.5">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} size={12} className="fill-nex-yellow text-nex-yellow" />
                    ))}
                  </div>
                </div>
                <p className="text-gray-600 leading-relaxed mt-4">"{testimonial.quote}"</p>
                <div className="flex items-center gap-3 mt-6">
                  <div
                    className="w-11 h-11 rounded-full flex items-center justify-center text-white font-display font-semibold text-sm"
                    style={{ backgroundColor: testimonial.color }}
                  >
                    {testimonial.initials}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-nex-dark">{testimonial.name}</p>
                    <p className="text-xs text-gray-400">{testimonial.role}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Pricing ─────────────────────────────────────────────── */}
      <section className="py-24 bg-gray-50">
        <div className="max-w-7xl mx-auto px-6">
          <SectionHeading
            eyebrow="Planos"
            title={<>Planos simples para crescer com você</>}
            subtitle="Escolha o plano ideal para sua equipe. Upgrade a qualquer momento."
          />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {[
              {
                name: 'Starter',
                price: 'R$ 60',
                period: '/mês',
                desc: 'Para começar',
                features: ['Até 3 usuários', '100 chamados/mês', 'SLA básico', 'Suporte por e-mail'],
                cta: 'Assinar Starter',
                highlight: false,
              },
              {
                name: 'Pro',
                price: 'R$ 149',
                period: '/mês',
                desc: 'Para equipes em crescimento',
                features: ['Usuários ilimitados', 'Chamados ilimitados', 'SLA avançado', 'Relatórios', 'Integrações', 'Suporte prioritário'],
                cta: 'Assinar Pro',
                highlight: true,
              },
              {
                name: 'Enterprise',
                price: 'Sob consulta',
                period: '',
                desc: 'Para grandes operações',
                features: ['Tudo do Pro', 'SSO & SAML', 'SLA personalizado', 'Onboarding dedicado', 'Suporte 24/7'],
                cta: 'Falar com vendas',
                highlight: false,
              },
            ].map((plan) => (
              <motion.div
                key={plan.name}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5 }}
                className={`relative rounded-3xl border p-8 shadow-sm hover:shadow-xl transition-all ${
                  plan.highlight
                    ? 'border-nex-yellow shadow-nex-yellow/20 scale-[1.03] bg-linear-to-b from-nex-yellow/6 to-white'
                    : 'border-gray-100 bg-white'
                }`}
              >
                {plan.highlight && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-nex-yellow text-nex-dark text-xs font-semibold px-3 py-1 rounded-full shadow-md shadow-nex-yellow/30">
                    Mais popular
                  </span>
                )}
                <h3 className="font-display text-xl font-bold text-nex-dark">{plan.name}</h3>
                <p className="text-sm text-gray-500 mt-1">{plan.desc}</p>
                <div className="mt-6">
                  <span className="font-display text-4xl font-bold text-nex-dark">{plan.price}</span>
                  <span className="text-gray-500">{plan.period}</span>
                </div>
                <ul className="mt-6 space-y-3 text-sm text-gray-600">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-center gap-2">
                      <CheckCircle2 size={16} className="text-nex-yellow" />
                      {f}
                    </li>
                  ))}
                </ul>
                <Link to="/register" className="block mt-8">
                  <Button size="lg" className="w-full" variant={plan.highlight ? 'primary' : 'ghost'}>
                    {plan.cta}
                  </Button>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── CTA banner ─────────────────────────────────────────── */}
      <section className="pb-24 bg-white px-6">
        <FadeIn className="max-w-5xl mx-auto">
          <div className="relative bg-nex-dark rounded-3xl overflow-hidden px-8 py-16 text-center shadow-2xl ring-1 ring-white/10">
            <div className="absolute inset-0">
              <div className="absolute -top-24 left-1/4 w-[300px] h-[300px] rounded-full bg-nex-yellow/25 blur-[100px]" />
              <div className="absolute -bottom-24 right-1/4 w-[300px] h-[300px] rounded-full bg-indigo-500/20 blur-[100px]" />
              <div
                className="absolute inset-0 opacity-[0.05]"
                style={{
                  backgroundImage:
                    'linear-gradient(to right, #fff 1px, transparent 1px), linear-gradient(to bottom, #fff 1px, transparent 1px)',
                  backgroundSize: '40px 40px',
                }}
              />
            </div>
            <div className="relative">
              <h2 className="font-display text-3xl lg:text-4xl font-bold text-white leading-tight">
                Pronto para transformar seu suporte?
              </h2>
              <p className="text-gray-400 mt-4 max-w-xl mx-auto">
                Crie sua conta gratuita e comece a gerenciar chamados em minutos. Sem cartão de crédito.
              </p>
              <div className="flex items-center justify-center gap-4 mt-8 flex-wrap">
                <Link to="/register">
                  <Button size="lg" icon={<ArrowRight size={18} />}>
                    Criar conta gratuita
                  </Button>
                </Link>
                <Link to="/login">
                  <Button size="lg" variant="outline" className="!border-white/20 !text-white hover:bg-white/10">
                    Já tenho conta
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </FadeIn>
      </section>

      {/* ─── Footer ─────────────────────────────────────────────── */}
      <footer className="bg-nex-dark py-14 px-6 border-t border-white/5">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-10">
          <div className="md:col-span-2">
            <div className="bg-nex-dark-light inline-block px-3 py-1.5 rounded-lg">
              <Logo inverted />
            </div>
            <p className="text-gray-500 text-sm mt-4 max-w-sm leading-relaxed">
              Plataforma de gestão de chamados para equipes que valorizam agilidade, transparência e bons resultados.
            </p>
          </div>

          {[
            { title: 'Produto', links: [{ label: 'Recursos', href: '#recursos' }, { label: 'Como funciona', href: '#como-funciona' }, { label: 'Demonstração', href: '/register' }] },
            { title: 'Empresa', links: [{ label: 'Sobre nós' }, { label: 'Carreiras' }, { label: 'Blog' }, { label: 'Contato' }] },
            { title: 'Legal', links: [{ label: 'Privacidade' }, { label: 'Termos de uso' }, { label: 'Segurança' }] },
          ].map((column) => (
            <div key={column.title}>
              <h4 className="text-sm font-semibold text-white mb-4">{column.title}</h4>
              <ul className="space-y-2.5">
                {column.links.map((link) => (
                  <li key={link.label}>
                    {'href' in link ? (
                      <a href={link.href} className="text-sm text-gray-500 hover:text-white transition-colors">
                        {link.label}
                      </a>
                    ) : (
                      <span className="text-sm text-gray-500">{link.label}</span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="max-w-7xl mx-auto border-t border-white/5 mt-12 pt-6 flex items-center justify-between flex-wrap gap-4">
          <Logo inverted />
          <p className="text-gray-500 text-sm">© 2026 NexOpera. Todos os direitos reservados.</p>
        </div>
      </footer>
    </div>
  )
}