export type Language = "ar" | "en"
export type LocalizedText = Record<Language, string>
export type SourceId = "un" | "idb" | "wdi" | "igme"
export type ViewSource = SourceId | "compare" | "timeline"
export type Status = "estimate" | "medium_projection" | "projection" | "mixed" | "published"

export type Observation = ({ year: number; period?: never } | { period: string; year?: never }) & {
  value: number
  status: Status
  uncertainty?: { lower: number; upper: number }
}

export interface IndicatorSeries {
  id: SourceId
  publisher: LocalizedText
  release: LocalizedText
  method: LocalizedText
  sourceUrl: string
  methodologyUrl: string
  terms: LocalizedText
  termsUrl: string
  snapshotPath: string
  observations: Observation[]
}

export interface Indicator {
  slug: string
  topic: "demographics" | "economy" | "services"
  title: LocalizedText
  question: LocalizedText
  definition: LocalizedText
  unit: LocalizedText
  decimals: number
  defaultPeriod?: string
  series: IndicatorSeries[]
}

export interface IndicatorView {
  source: ViewSource
  series: IndicatorSeries[]
  rows: { period: string; year: number; cells: (Observation | null)[] }[]
  period: string | null
  year: number | null
}

function observationPeriod(point: Observation) {
  return point.period ?? String(point.year)
}

export function periodDate(period: string) {
  const [year, month = "01", day = "01"] = period.split("-")
  return new Date(`${year}-${month}-${day}T00:00:00Z`)
}

function isPeriod(period: string) {
  if (!/^\d{4}(?:-\d{2}(?:-\d{2})?)?$/.test(period)) return false
  const date = periodDate(period)
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, period.length) === period
}

function nextPeriod(period: string) {
  const date = periodDate(period)
  if (period.length === 4) date.setUTCFullYear(date.getUTCFullYear() + 1)
  else if (period.length === 7) date.setUTCMonth(date.getUTCMonth() + 1)
  else date.setUTCDate(date.getUTCDate() + 1)
  return date.toISOString().slice(0, period.length)
}

export function resolveView(indicator: Indicator, requestedSource: string | null, requestedPeriod: string | null): IndicatorView {
  const match = indicator.series.find(series => series.id === requestedSource)
  const series = match ? [match] : indicator.series
  const source = series.length === 1 ? series[0].id : requestedSource === "timeline" ? "timeline" : "compare"
  const values = series.map(item => new Map(item.observations.map(point => [observationPeriod(point), point])))
  const periods = [...new Set(values.flatMap(value => [...value.keys()]))].sort()
  const rows = periods.flatMap(period => {
    const cells = values.map(value => value.get(period) ?? null)
    if (source === "compare" && cells.some(cell => cell === null)) return []
    return [{ period, year: Number(period.slice(0, 4)), cells }]
  })

  let selected = rows.at(-1)
  const targetPeriod = requestedPeriod && isPeriod(requestedPeriod) ? requestedPeriod : indicator.defaultPeriod
  if (rows.length && targetPeriod) {
    const exact = rows.find(row => row.period === targetPeriod)
    const target = periodDate(targetPeriod).getTime()
    const distance = (period: string) => Math.abs(periodDate(period).getTime() - target)
    selected = exact ?? rows.reduce((nearest, row) =>
      distance(row.period) < distance(nearest.period) ? row : nearest)
  }
  return { source, series, rows, period: selected?.period ?? null, year: selected?.year ?? null }
}

export function chartSegments(observations: Observation[]) {
  const segments: { projected: boolean; points: Observation[] }[] = []
  for (const point of observations) {
    const projected = point.status === "medium_projection" || point.status === "projection"
    const segment = segments.at(-1)
    const previous = segment?.points.at(-1)
    if (!segment || !previous || nextPeriod(observationPeriod(previous)) !== observationPeriod(point)) {
      segments.push({ projected, points: [point] })
    } else if (segment.projected !== projected) {
      segments.push({ projected, points: [previous, point] })
    } else {
      segment.points.push(point)
    }
  }
  return segments
}
