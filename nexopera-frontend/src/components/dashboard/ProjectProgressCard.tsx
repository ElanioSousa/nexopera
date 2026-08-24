import ReactECharts from 'echarts-for-react'
import { Card } from '@/components/ui/Card'
import { useDashboardStats } from '@/hooks/useDashboard'

function resolveCssVar(name: string): string {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || '#fff'
}

export function ProjectProgressCard() {
  const { data: stats, isLoading } = useDashboardStats()

  if (isLoading || !stats) {
    return (
      <Card className="h-80 flex items-center justify-center">
        <div className="animate-pulse text-gray-500">Carregando...</div>
      </Card>
    )
  }

  const finishedPct = stats.total ? Math.round((stats.finished / stats.total) * 100) : 0

  const option = {
    series: [
      {
        type: 'gauge',
        startAngle: 220,
        endAngle: -40,
        min: 0,
        max: 100,
        radius: '95%',
        pointer: { show: false },
        progress: { show: true, width: 16, itemStyle: { color: '#F5C518' } },
        axisLine: { lineStyle: { width: 16, color: [[1, 'rgba(245,197,24,0.15)']] } },
        axisTick: { show: false },
        splitLine: { show: false },
        axisLabel: { show: false },
        detail: {
          valueAnimation: true,
          formatter: '{value}%',
          color: resolveCssVar('--nex-text'),
          fontSize: 30,
          fontWeight: 700,
          offsetCenter: [0, '10%'],
        },
        data: [{ value: finishedPct }],
      },
    ],
  }

  return (
    <Card delay={0.4} className="h-full flex flex-col">
      <h3 className="text-sm font-semibold text-nex-text mb-2">Progresso dos Chamados</h3>
      <div className="flex-1 h-48">
        <ReactECharts option={option} style={{ height: '100%', width: '100%' }} />
      </div>
      <div className="flex items-center justify-center gap-4 text-xs mt-1">
        <span className="flex items-center gap-1.5 text-gray-500">
          <span className="w-2.5 h-2.5 rounded-full bg-nex-yellow" /> Finalizados
        </span>
        <span className="flex items-center gap-1.5 text-gray-500">
          <span className="w-2.5 h-2.5 rounded-full bg-blue-500" /> Em andamento
        </span>
        <span className="flex items-center gap-1.5 text-gray-500">
          <span className="w-2.5 h-2.5 rounded-full bg-gray-300" /> Pendentes
        </span>
      </div>
    </Card>
  )
}
