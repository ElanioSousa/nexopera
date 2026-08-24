import ReactECharts from 'echarts-for-react'
import { Card } from '@/components/ui/Card'
import { useDashboardStats } from '@/hooks/useDashboard'

function resolveCssVar(name: string): string {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || '#fff'
}

export function SLAGauge() {
  const { data, isLoading } = useDashboardStats()
  const value = data?.slaCompliance ?? 0
  const textColor = resolveCssVar('--nex-text')

  const option = {
    series: [
      {
        type: 'gauge',
        startAngle: 180,
        endAngle: 0,
        min: 0,
        max: 100,
        splitNumber: 5,
        axisLine: { lineStyle: { width: 12, color: [[0.6, '#ef4444'], [0.8, '#f59e0b'], [1, '#10b981']] } },
        pointer: { itemStyle: { color: '#999' } },
        axisTick: { distance: -15, length: 8, lineStyle: { color: '#999', width: 1 } },
        splitLine: { distance: -15, length: 12, lineStyle: { color: '#999', width: 1 } },
        axisLabel: { color: '#999', distance: -30, fontSize: 12 },
        detail: { value, formatter: '{value}%', color: textColor, fontSize: 24 },
        data: [{ value }],
      },
    ],
  }

  return (
    <Card className="h-80">
      <h3 className="text-sm font-semibold text-nex-text mb-4">SLA Cumprido</h3>
      <div className="h-64">
        {isLoading || !data ? (
          <div className="flex items-center justify-center h-full">
            <div className="animate-pulse text-gray-500">Carregando...</div>
          </div>
        ) : (
          <ReactECharts option={option} style={{ height: '100%', width: '100%' }} />
        )}
      </div>
    </Card>
  )
}
