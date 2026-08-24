import ReactECharts from 'echarts-for-react'
import { Card } from '@/components/ui/Card'
import { useDailyTickets } from '@/hooks/useDashboard'

export function WeeklyLineChart() {
  const { data, isLoading, error } = useDailyTickets()

  if (isLoading) {
    return (
      <Card className="h-80 flex items-center justify-center">
        <div className="animate-pulse text-gray-500">Carregando...</div>
      </Card>
    )
  }

  if (error || !data || data.length === 0) {
    return (
      <Card className="h-80 flex items-center justify-center">
        <p className="text-gray-500 text-sm">Nenhum dado disponível.</p>
      </Card>
    )
  }

  const option = {
    tooltip: { trigger: 'axis' },
    grid: { left: 10, right: 10, top: 20, bottom: 10 },
    xAxis: { type: 'category', data: data.map((d) => d.day), axisLine: { show: false }, axisTick: { show: false } },
    yAxis: { type: 'value', axisLine: { show: false }, axisTick: { show: false } },
    series: [{ data: data.map((d) => d.count), type: 'line', smooth: true, lineStyle: { width: 3, color: '#8b5cf6' }, itemStyle: { color: '#8b5cf6' }, areaStyle: { opacity: 0.1 } }],
  }

  return (
    <Card delay={0.3} className="h-80">
      <h3 className="text-sm font-semibold text-nex-text mb-4">Chamados dos últimos 7 dias</h3>
      <div className="h-64">
        <ReactECharts option={option} style={{ height: '100%', width: '100%' }} />
      </div>
    </Card>
  )
}