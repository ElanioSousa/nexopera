import ReactECharts from 'echarts-for-react'
import { Card } from '@/components/ui/Card'
import { usePriorityBreakdown } from '@/hooks/useDashboard'

export function PriorityBarChart() {
  const { data, isLoading, error } = usePriorityBreakdown()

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
    tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
    grid: { left: 10, right: 10, top: 20, bottom: 10 },
    xAxis: { type: 'value', axisLine: { show: false }, axisTick: { show: false } },
    yAxis: { type: 'category', data: data.map((d) => d.label), axisLine: { show: false }, axisTick: { show: false } },
    series: [{ type: 'bar', data: data.map((d) => ({ value: d.count, itemStyle: { color: d.color } })), barWidth: 22, emphasis: { itemStyle: { opacity: 0.8 } } }],
  }

  return (
    <Card delay={0.4} className="h-80">
      <h3 className="text-sm font-semibold text-nex-text mb-4">Chamados por Prioridade</h3>
      <div className="h-64">
        <ReactECharts option={option} style={{ height: '100%', width: '100%' }} />
      </div>
    </Card>
  )
}