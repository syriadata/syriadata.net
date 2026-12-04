import { chartSegments, periodDate } from "@/lib/indicator-view"
import { formatPeriod, indicatorNumberFormatter } from "@/lib/indicator-export"
import type { Language } from "@/lib/indicator-view"
import type { ExplorerRow } from "@/lib/cost-explorer"

export type ChartSeries = { id: string; label: string; color: string; rows: ExplorerRow[] }

const plot = { left: 54, right: 604, top: 16, bottom: 220 }
const lineStyles = [undefined, "7 4", "2 4"]

export function BasketChart({ series, periods, period, language, unit, onPeriod }: {
  series: ChartSeries[]
  periods: string[]
  period: string
  language: Language
  unit: string
  onPeriod: (period: string) => void
}) {
  const start = periodDate(periods[0]).getTime()
  const end = periodDate(periods.at(-1)!).getTime()
  const values = series.flatMap(line => line.rows.map(row => row.value))
  const step = 2500
  const low = Math.floor(Math.min(...values) / step) * step
  const high = Math.max(low + step, Math.ceil(Math.max(...values) / step) * step)
  const x = (month: string) => start === end ? (plot.left + plot.right) / 2 :
    plot.left + (periodDate(month).getTime() - start) / (end - start) * (plot.right - plot.left)
  const y = (value: number) => plot.bottom - (value - low) / (high - low) * (plot.bottom - plot.top)
  const ticks = [...new Set([periods[0], periods[Math.round((periods.length - 1) / 3)], periods[Math.round((periods.length - 1) * 2 / 3)], periods.at(-1)!])]
  const yTicks = Array.from({ length: (high - low) / step + 1 }, (_, index) => low + index * step)
  const axis = indicatorNumberFormatter(language, { maximumFractionDigits: 1 })

  return (
    <div>
      <p className="text-xs font-medium text-[#526e66]">{unit}</p>
      <svg viewBox="0 0 622 251" role="img" aria-labelledby="basket-chart-title" aria-describedby="basket-chart-controls"
        className="w-full text-[19px] text-[#526e66] [direction:ltr] sm:text-[13px]">
        {yTicks.map(tick => (
          <g key={tick}>
            <line x1={plot.left} x2={plot.right} y1={y(tick)} y2={y(tick)} stroke="#dae7e2" />
            <text x={plot.left - 10} y={y(tick)} dominantBaseline="middle" textAnchor="end" fill="currentColor">{axis(tick / 1000)}</text>
          </g>
        ))}
        {ticks.map((tick, index) => (
          <text key={tick} x={x(tick)} y={244} textAnchor={index === 0 ? "start" : index === ticks.length - 1 ? "end" : "middle"} fill="currentColor">
            {formatPeriod(tick, language, true)}
          </text>
        ))}
        <line x1={x(period)} x2={x(period)} y1={plot.top} y2={plot.bottom} stroke="#6e8f83" strokeDasharray="4 5" />
        {series.map((line, index) => (
          <g key={line.id}>
            {chartSegments(line.rows.map(row => ({ period: row.period, value: row.value, status: "published" }))).map(({ points }) => (
              <polyline key={points[0].period} points={points.map(point => `${x(point.period!)},${y(point.value)}`).join(" ")}
                stroke={line.color} strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" strokeDasharray={lineStyles[index]} fill="none" />
            ))}
            {line.rows.map(row => (
              <circle key={row.period} cx={x(row.period)} cy={y(row.value)} r={row.period === period ? 5 : 2.8}
                fill={row.period === period ? line.color : "white"} stroke={line.color} strokeWidth={row.period === period ? 3 : 1.7} />
            ))}
          </g>
        ))}
        {periods.map((month, index) => {
          const left = index === 0 ? plot.left - 8 : (x(periods[index - 1]) + x(month)) / 2
          const right = index === periods.length - 1 ? plot.right + 8 : (x(month) + x(periods[index + 1])) / 2
          return <rect key={month} x={left} y={plot.top} width={right - left} height={plot.bottom - plot.top}
            fill="transparent" onClick={() => onPeriod(month)} className="cursor-pointer" aria-hidden="true" />
        })}
      </svg>
      <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm text-[#36564d]">
        {series.map((line, index) => (
          <li key={line.id} className="flex items-center gap-2">
            <span aria-hidden="true" className={`w-5 border-t-2 ${index === 1 ? "border-dashed" : index === 2 ? "border-dotted" : ""}`} style={{ borderColor: line.color }} />
            {line.label}
          </li>
        ))}
      </ul>
    </div>
  )
}
