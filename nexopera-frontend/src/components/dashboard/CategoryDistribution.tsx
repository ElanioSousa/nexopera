import ReactECharts from 'echarts-for-react'
import { Card } from '@/components/ui/Card'

const data = [
  { name: 'Suporte Técnico', value: 42 },
  { name: 'Infraestrutura', value: 28 },
  { name: 'Software', value: 18 },
  { name: 'Hardware', value: 12 },
]

export function CategoryDistribution() {
  const option = {
    tooltip: { trigger: 'item' },
    legend: { show: false },
    series: [
      {
        name: 'Categoria',
        type: 'pie',
        radius: ['40%', '70%'],
        avoidLabelOverlap: false,
        label: { show: false },
        data: data.map((d, i) => ({
          value: d.value,
          name: d.name,
          itemStyle: { color: ['#8b5cf6', '#3b82f6', '#10b981', '#f59e0b'][i] },
        })),
      },
    ],
  }

  return (
    <Card className="h-80">
      <h3 className="text-sm font-semibold text-nex-text mb-4">Chamados por Categoria</h3>
      <div className="h-64">
        <ReactECharts option={option} style={{ height: '100%', width: '100%' }} />
      </div>
    </Card>
  )
}
