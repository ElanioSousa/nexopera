import ReactECharts from 'echarts-for-react'
import { Card } from '@/components/ui/Card'
import { useStatusBreakdown } from '@/hooks/useDashboard'

export function StatusDonutChart() {
  const { data, isLoading } = useStatusBreakdown()

  if (isLoading || !data) {
    return (
      <Card className="h-80 flex items-center justify-center">
        <div className="animate-pulse text-gray-500">Carregando...</div>
      </Card>
    )
  }

  const total = data.reduce((sum, item) => sum + item.count, 0)
  const option = {
    tooltip: { trigger: 'item' },
    legend: { show: false },
    series: [
      {
        name: 'Status',
        type: 'pie',
        radius: ['50%', '70%'],
        avoidLabelOverlap: false,
        padAngle: 3,
        data: data.map((d) => ({ value: d.count, name: d.label, itemStyle: { color: d.color } })),
        label: { show: false },
        emphasis: { itemStyle: { shadowBlur: 10, shadowOffsetX: 0, shadowColor: 'rgba(0,0,0,0.5)' } },
      },
    ],
  }

  return (
    <Card delay={0.2} className="h-80">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-nex-text">Chamados por Status</h3>
        <span className="font-display text-xl font-bold text-nex-text">{total}</span>
      </div>
      <div className="h-56">
        <ReactECharts option={option} style={{ height: '100%', width: '100%' }} />
      </div>
      <div className="grid grid-cols-2 gap-2 mt-2">
        {data.map((item) => (
          <div key={item.status} className="flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
              <span className="text-gray-400">{item.label}</span>
            </div>
            <span className="font-semibold text-nex-text">{item.count}</span>
          </div>
        ))}
      </div>
    </Card>
  )
}