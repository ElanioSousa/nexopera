import ReactECharts from 'echarts-for-react'
import { Card } from '@/components/ui/Card'
import { useDailyTickets } from '@/hooks/useDashboard'

export function ProjectAnalyticsChart() {
  const { data, isLoading } = useDailyTickets()

  if (isLoading || !data) {
    return (
      <Card className="h-80 flex items-center justify-center">
        <div className="animate-pulse text-gray-500">Carregando...</div>
      </Card>
    )
  }

  const maxIndex = data.reduce((best, item, index) => (item.count > data[best].count ? index : best), 0)

  const option = {
    tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
    grid: { left: 10, right: 10, top: 20, bottom: 10, containLabel: true },
    xAxis: { type: 'category', data: data.map((d) => d.day), axisLine: { show: false }, axisTick: { show: false } },
    yAxis: { type: 'value', axisLine: { show: false }, axisTick: { show: false }, splitLine: { lineStyle: { color: 'rgba(148,163,184,0.15)' } } },
    series: [
      {
        type: 'bar',
        data: data.map((d, index) => ({
          value: d.count,
          itemStyle: { color: index === maxIndex ? '#F5C518' : 'rgba(245,197,24,0.25)', borderRadius: [8, 8, 8, 8] },
        })),
        barWidth: 18,
      },
    ],
  }

  return (
    <Card delay={0.2} className="h-80">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-nex-text">Chamados dos últimos 7 dias</h3>
      </div>
      <div className="h-64">
        <ReactECharts option={option} style={{ height: '100%', width: '100%' }} />
      </div>
    </Card>
  )
}
