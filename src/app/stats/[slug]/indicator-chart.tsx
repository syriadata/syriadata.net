import { chartSegments, periodDate, type IndicatorView, type SourceId } from "@/lib/indicator-view"

export const seriesColors: Record<SourceId, string> = { un: "#03695d", idb: "#91451c", wdi: "#03695d", igme: "#03695d" }

const plot = { left: 67, right: 620, top: 20, bottom: 240 }

function tickStep(span: number) {
  const magnitude = 10 ** Math.floor(Math.log10(span / 5))
  return ([1, 2, 2.5, 5, 10].find(step => step * magnitude >= span / 5) ?? 10) * magnitude
}

export default function IndicatorChart({ view, valueLabel, periodLabel, titleId = "indicator-title", descriptionId = "indicator-description indicator-legend" }: {
  view: IndicatorView
  valueLabel: (value: number) => string
  periodLabel: (period: string) => string
  titleId?: string
  descriptionId?: string
}) {
  const start = periodDate(view.rows[0].period).getTime()
  const end = periodDate(view.rows.at(-1)!.period).getTime()
  const values = view.rows.flatMap(row => row.cells.flatMap(cell => cell ? cell.value : []))
  const low = Math.min(0, ...values)
  const high = Math.max(0, ...values)
  const step = tickStep(high - low || 1)
  const lowStep = Math.floor(low / step)
  const highStep = Math.ceil((high || (low === 0 ? 1 : 0)) / step)
  const x = (period: string) => start === end ? (plot.left + plot.right) / 2 :
    plot.left + (periodDate(period).getTime() - start) / (end - start) * (plot.right - plot.left)
  const y = (value: number) => plot.bottom - (value / step - lowStep) / (highStep - lowStep) * (plot.bottom - plot.top)
  const ticks = Array.from({ length: 5 }, (_, i) => view.rows[Math.round((view.rows.length - 1) * i / 4)].period)
  const distinctTicks = [...new Set(ticks)].filter((period, i, all) =>
    i === 0 || x(period) - x(all[i - 1]) >= 76)
  const yTicks = Array.from({ length: highStep - lowStep + 1 }, (_, i) => (lowStep + i) * step)
  const selected = view.rows.find(row => row.period === view.period)

  return (
    <svg viewBox="0 0 640 276" role="img" aria-labelledby={titleId} aria-describedby={descriptionId}
      className="w-full [direction:ltr] text-[19px] text-muted-foreground sm:text-[14px]">
      {yTicks.map(tick => (
        <g key={tick}>
          <line x1={plot.left} x2={plot.right} y1={y(tick)} y2={y(tick)} stroke={tick === 0 ? "#88978f" : "#d7e0dc"} />
          <text x={plot.left - 8} y={y(tick)} textAnchor="end" dominantBaseline="middle" fill="currentColor">{valueLabel(tick)}</text>
        </g>
      ))}
      {distinctTicks.map(period => {
        const position = x(period)
        const anchor = position <= plot.left ? "start" : position >= plot.right ? "end" : "middle"
        return <text key={period} x={position} y={267} textAnchor={anchor} fill="currentColor">{periodLabel(period)}</text>
      })}
      {view.series.map((series, index) => chartSegments(view.rows.flatMap(row => row.cells[index] ?? [])).map(({ projected, points }) => {
        const color = seriesColors[series.id]
        const first = points[0].period ?? String(points[0].year)
        if (points.length === 1) {
          return <circle key={`${series.id}-${first}-${projected}`} cx={x(first)} cy={y(points[0].value)} r={3} fill={color} />
        }
        const path = points.map((point, i) => `${i ? "L" : "M"}${x(point.period ?? String(point.year))},${y(point.value)}`).join(" ")
        return <path key={`${series.id}-${first}-${projected}`} d={path} fill="none" stroke={color} strokeWidth={3} strokeDasharray={projected ? "6 5" : undefined} />
      }))}
      {selected && (
        <g>
          <line x1={x(selected.period)} x2={x(selected.period)} y1={plot.top} y2={plot.bottom} stroke="#88978f" strokeDasharray="3 4" />
          {selected.cells.map((cell, index) => cell && (
            <circle key={view.series[index].id} cx={x(selected.period)} cy={y(cell.value)} r={5} fill={seriesColors[view.series[index].id]} stroke="white" />
          ))}
        </g>
      )}
    </svg>
  )
}
