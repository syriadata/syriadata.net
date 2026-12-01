import { chartSegments, type IndicatorView, type SourceId } from "@/lib/indicator-view"

export const seriesColors: Record<SourceId, string> = { un: "#03695d", idb: "#91451c", wdi: "#03695d" }

const plot = { left: 67, right: 620, top: 20, bottom: 240 }

function tickStep(span: number) {
  const magnitude = 10 ** Math.floor(Math.log10(span / 5))
  return ([1, 2, 2.5, 5, 10].find(step => step * magnitude >= span / 5) ?? 10) * magnitude
}

export default function IndicatorChart({ view, valueLabel, yearLabel }: {
  view: IndicatorView
  valueLabel: (value: number) => string
  yearLabel: (year: number) => string
}) {
  const firstYear = view.rows[0].year
  const lastYear = view.rows.at(-1)!.year
  const values = view.rows.flatMap(row => row.cells.map(cell => cell.value))
  const low = Math.min(0, ...values)
  const high = Math.max(0, ...values)
  const step = tickStep(high - low || 1)
  const lowStep = Math.floor(low / step)
  const highStep = Math.ceil((high || (low === 0 ? 1 : 0)) / step)
  const x = (year: number) => firstYear === lastYear ? (plot.left + plot.right) / 2 :
    plot.left + (year - firstYear) / (lastYear - firstYear) * (plot.right - plot.left)
  const y = (value: number) => plot.bottom - (value / step - lowStep) / (highStep - lowStep) * (plot.bottom - plot.top)
  const yearTicks = Array.from({ length: 5 }, (_, i) => Math.round(firstYear + (lastYear - firstYear) * i / 4))
  const yTicks = Array.from({ length: highStep - lowStep + 1 }, (_, i) => (lowStep + i) * step)
  const selected = view.rows.find(row => row.year === view.year)

  return (
    <svg viewBox="0 0 640 276" role="img" aria-labelledby="indicator-title" aria-describedby="indicator-description indicator-legend"
      className="w-full [direction:ltr] text-[19px] text-muted-foreground sm:text-[14px]">
      {yTicks.map(tick => (
        <g key={tick}>
          <line x1={plot.left} x2={plot.right} y1={y(tick)} y2={y(tick)} stroke={tick === 0 ? "#88978f" : "#d7e0dc"} />
          <text x={plot.left - 8} y={y(tick)} textAnchor="end" dominantBaseline="middle" fill="currentColor">{valueLabel(tick)}</text>
        </g>
      ))}
      {[...new Set(yearTicks)].map(year => (
        <text key={year} x={x(year)} y={267} textAnchor="middle" fill="currentColor">{yearLabel(year)}</text>
      ))}
      {view.series.map((series, index) => chartSegments(view.rows.map(row => row.cells[index])).map(({ projected, points }) => {
        const color = seriesColors[series.id]
        const first = points[0]
        if (points.length === 1) {
          return <circle key={`${series.id}-${first.year}-${projected}`} cx={x(first.year)} cy={y(first.value)} r={3} fill={color} />
        }
        const path = points.map((point, i) => `${i ? "L" : "M"}${x(point.year)},${y(point.value)}`).join(" ")
        return <path key={`${series.id}-${first.year}-${projected}`} d={path} fill="none" stroke={color} strokeWidth={3} strokeDasharray={projected ? "6 5" : undefined} />
      }))}
      {selected && (
        <g>
          <line x1={x(selected.year)} x2={x(selected.year)} y1={plot.top} y2={plot.bottom} stroke="#88978f" strokeDasharray="3 4" />
          {selected.cells.map((cell, index) => (
            <circle key={view.series[index].id} cx={x(selected.year)} cy={y(cell.value)} r={5} fill={seriesColors[view.series[index].id]} stroke="white" />
          ))}
        </g>
      )}
    </svg>
  )
}
