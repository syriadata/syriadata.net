export type Language = "ar" | "en"
export type LocalizedText = Record<Language, string>
export type SourceId = "un" | "idb" | "wdi"
export type ViewSource = SourceId | "compare"
export type Status = "estimate" | "medium_projection" | "mixed" | "published"

export interface Observation {
  year: number
  value: number
  status: Status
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
  topic: "demographics" | "economy"
  title: LocalizedText
  question: LocalizedText
  definition: LocalizedText
  unit: LocalizedText
  decimals: number
  series: IndicatorSeries[]
}

export interface IndicatorView {
  source: ViewSource
  series: IndicatorSeries[]
  rows: { year: number; cells: Observation[] }[]
  year: number | null
}

export function resolveView(indicator: Indicator, requestedSource: string | null, requestedYear: string | null): IndicatorView {
  const match = indicator.series.find(series => series.id === requestedSource)
  const series = match ? [match] : indicator.series
  const source = series.length === 1 ? series[0].id : "compare"
  const remaining = series.slice(1).map(item => new Map(item.observations.map(point => [point.year, point])))
  const rows = series[0].observations.flatMap(point => {
    const matches = remaining.map(values => values.get(point.year))
    return matches.every(cell => cell !== undefined) ? [{ year: point.year, cells: [point, ...matches] }] : []
  }).sort((a, b) => a.year - b.year)

  let year = rows.at(-1)?.year ?? null
  if (rows.length && requestedYear && /^\d{4}$/.test(requestedYear)) {
    const target = Number(requestedYear)
    year = rows.reduce((nearest, row) =>
      Math.abs(row.year - target) < Math.abs(nearest - target) ? row.year : nearest, rows[0].year)
  }
  return { source, series, rows, year }
}

export function chartSegments(observations: Observation[]) {
  const segments: { projected: boolean; points: Observation[] }[] = []
  for (const point of observations) {
    const projected = point.status === "medium_projection"
    const segment = segments.at(-1)
    const previous = segment?.points.at(-1)
    if (!segment || !previous || previous.year !== point.year - 1) {
      segments.push({ projected, points: [point] })
    } else if (segment.projected !== projected) {
      segments.push({ projected, points: [previous, point] })
    } else {
      segment.points.push(point)
    }
  }
  return segments
}
