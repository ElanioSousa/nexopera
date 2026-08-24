import type {
  DailyTicketCount,
  DashboardStats,
  Feature,
  PriorityBreakdown,
  ProcessStep,
  StatusBreakdown,
  Ticket,
  TicketHistoryEntry,
  User,
} from '@/types'

export const mockUser: User = {
  name: 'Pedro Oliveira',
  role: 'Administrador',
}

export const mockDashboardStats: DashboardStats = {
  total: 128,
  totalGrowth: 15,
  inProgress: 45,
  awaitingAction: 3,
  finished: 72,
  finishedGrowth: 20,
  delayed: 11,
  slaCompliance: 92,
  slaGrowth: 8,
}

export const mockStatusBreakdown: StatusBreakdown[] = [
  { status: 'novo', label: 'Novo', count: 18, color: '#F5C518' },
  { status: 'em_andamento', label: 'Em Andamento', count: 45, color: '#3B82F6' },
  { status: 'aguardando', label: 'Aguardando', count: 22, color: '#8B5CF6' },
  { status: 'resolvido', label: 'Resolvido', count: 30, color: '#22C55E' },
  { status: 'fechado', label: 'Fechado', count: 13, color: '#6B7280' },
]

export const mockDailyTickets: DailyTicketCount[] = [
  { day: 'Seg', count: 12 },
  { day: 'Ter', count: 18 },
  { day: 'Qua', count: 15 },
  { day: 'Qui', count: 22 },
  { day: 'Sex', count: 28 },
  { day: 'Sáb', count: 8 },
  { day: 'Dom', count: 5 },
]

export const mockPriorityBreakdown: PriorityBreakdown[] = [
  { priority: 'alta', label: 'Alta', count: 35, color: '#EF4444' },
  { priority: 'media', label: 'Média', count: 58, color: '#F5C518' },
  { priority: 'baixa', label: 'Baixa', count: 35, color: '#22C55E' },
]

export const mockFeatures: Feature[] = [
  {
    id: '1',
    title: 'Criação de Chamados',
    description: 'Abra chamados de forma rápida e intuitiva com categorias e prioridades.',
    icon: 'ticket',
    color: '#3B82F6',
  },
  {
    id: '2',
    title: 'Atribuição Inteligente',
    description: 'Distribua chamados automaticamente para a equipe mais adequada.',
    icon: 'users',
    color: '#22C55E',
  },
  {
    id: '3',
    title: 'Acompanhamento em Tempo Real',
    description: 'Monitore o status de cada chamado com atualizações instantâneas.',
    icon: 'activity',
    color: '#8B5CF6',
  },
  {
    id: '4',
    title: 'Base de Conhecimento',
    description: 'Centralize soluções e documentação para resolução mais rápida.',
    icon: 'book',
    color: '#F5C518',
  },
  {
    id: '5',
    title: 'Gestão de SLA',
    description: 'Controle prazos e garanta o cumprimento dos acordos de nível de serviço.',
    icon: 'clock',
    color: '#EC4899',
  },
  {
    id: '6',
    title: 'Relatórios e Indicadores',
    description: 'Visualize métricas e tome decisões baseadas em dados.',
    icon: 'bar-chart',
    color: '#1E3A5F',
  },
  {
    id: '7',
    title: 'Notificações e Alertas',
    description: 'Receba avisos sobre chamados urgentes e prazos próximos.',
    icon: 'bell',
    color: '#F97316',
  },
  {
    id: '8',
    title: 'Integrações',
    description: 'Conecte com ferramentas externas e automatize fluxos de trabalho.',
    icon: 'plug',
    color: '#14B8A6',
  },
]

export const mockProcessSteps: ProcessStep[] = [
  { step: 1, title: 'Abertura', description: 'O usuário abre um chamado descrevendo o problema.' },
  { step: 2, title: 'Triagem', description: 'O chamado é classificado e direcionado ao responsável.' },
  { step: 3, title: 'Atendimento', description: 'A equipe trabalha na resolução do problema.' },
  { step: 4, title: 'Conclusão', description: 'O chamado é resolvido e encerrado com feedback.' },
]

export const mockTicketHistory: TicketHistoryEntry[] = [
  {
    id: 1,
    status: 'novo',
    label: 'Chamado aberto',
    description: 'Chamado criado pelo usuário',
    timestamp: '17/08/2026 08:00',
    user: 'Pedro Oliveira',
  },
  {
    id: 2,
    status: 'em_andamento',
    label: 'Em atendimento',
    description: 'Atribuído à equipe de suporte',
    timestamp: '17/08/2026 08:15',
    user: 'Sistema',
  },
  {
    id: 3,
    status: 'aguardando',
    label: 'Aguardando resposta',
    description: 'Solicitada informação adicional ao usuário',
    timestamp: '17/08/2026 09:30',
    user: 'Ana Costa',
  },
]

export const mockTickets: Ticket[] = [
  {
    id: 2458,
    title: 'Erro ao acessar o sistema',
    description: 'Usuário não consegue fazer login no portal.',
    status: 'em_andamento',
    priority: 'alta',
    category: 'Suporte Técnico',
    assignee: 'Ana Costa',
    createdAt: '2026-08-17T08:00:00',
    updatedAt: '2026-08-17T09:30:00',
  },
]

export async function mockFetcher<T>(data: T, delay = 300): Promise<T> {
  await new Promise((resolve) => setTimeout(resolve, delay))
  return data
}
