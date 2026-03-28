import React from 'react'
import { Radar } from 'react-chartjs-2'
import { Chart as ChartJS, RadialLinearScale, PointElement, LineElement, Filler, Tooltip, Legend } from 'chart.js'

ChartJS.register(RadialLinearScale, PointElement, LineElement, Filler, Tooltip, Legend)

export function FiveElementsRadar({ data }){
  const labels = ['金','木','水','火','土']
  const values = labels.map(k => data?.[k] ?? 0)
  const ds = {
    labels,
    datasets: [{
      label: '五行分数',
      data: values,
      backgroundColor: 'rgba(34, 211, 238, 0.2)',
      borderColor: '#22D3EE',
      borderWidth: 1,
    }]
  }
  const options = {
    scales: { r: { angleLines: { color: 'rgba(34,211,238,.2)' }, grid: { color: 'rgba(34,211,238,.2)' }, pointLabels: { color: '#A5F3FC' }, ticks: { display: false } } },
    plugins: { legend: { display: false } }
  }
  return <Radar data={ds} options={options} />
}
