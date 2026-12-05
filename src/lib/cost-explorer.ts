import basket from "../data/syria-cost-of-living-wfp.json" with { type: "json" }
import extracts from "../data/wfp-bulletin-extracts.json" with { type: "json" }
import population from "../../public/data/syria-governorate-population-landscan2025.json" with { type: "json" }
import { csvCell } from "./csv.mjs"

export const governorates = population.governorates.map(({ code, name }) => ({ code, name }))
export const bulletins = basket.months.map(({ period, issue, denomination, url, sourceSha256 }) => ({
  period, issue, denomination, url, sourceSha256,
}))
export const retailItems = extracts.retailItems
export type RetailItem = (typeof retailItems)[number]

export type ExplorerRow = {
  period: string
  area: string
  measure: "basket" | "retail_price"
  item: string
  value: number
  currency: string
  unit: string
  issue: number
  page: number
  table: string
  url: string
  sha256: string
  change?: number | null
}

function monthOffset(period: string, offset: number) {
  const date = new Date(`${period}-01T00:00:00Z`)
  date.setUTCMonth(date.getUTCMonth() + offset)
  return date.toISOString().slice(0, 7)
}

function source(issue: number, page: number, table: string) {
  const release = bulletins.find(bulletin => bulletin.issue === issue)
  if (!release) throw new Error(`Unknown WFP bulletin ${issue}`)
  return {
    issue, page, table, currency: release.denomination, sha256: release.sourceSha256,
    url: `${release.url.split("#")[0]}#page=${page}`,
  }
}

export const nationalHistory = extracts.nationalHistory.flatMap(({ issue, firstPeriod, values }) =>
  values.map((value, index): ExplorerRow => ({
    ...source(issue, 4, "Chart 4"), period: monthOffset(firstPeriod, index),
    area: "national", measure: "basket", item: "", value, unit: "household of 5 / month",
  })))

const latestHistory = [...new Map(nationalHistory.map(row => [row.period, row])).values()]

export const basketRows: ExplorerRow[] = [
  ...latestHistory.filter(row => !basket.months.some(snapshot => snapshot.period === row.period)),
  ...basket.months.flatMap(snapshot => {
    const shared = { period: snapshot.period, measure: "basket", item: "", unit: "household of 5 / month" } as const
    return [
      { ...shared, ...source(snapshot.issue, 4, "National estimate"), area: "national", value: snapshot.national },
      ...Object.entries(snapshot.values).map(([area, value]) => ({
        ...shared, ...source(snapshot.issue, 4, "Figure 1"), area, value,
      })),
    ]
  }),
]
export const basketPeriods = [...new Set(basketRows.map(row => row.period))].sort()

export const retailRows: ExplorerRow[] = extracts.retailReleases.flatMap(({ issue, values }) => {
  const release = bulletins.find(bulletin => bulletin.issue === issue)
  const itemValues: Record<string, number> = values
  if (!release || Object.keys(itemValues).length !== retailItems.length ||
    retailItems.some(item => !Number.isFinite(itemValues[item.id]))) throw new Error(`Incomplete WFP retail bulletin ${issue}`)
  return retailItems.map(item => ({
    ...source(issue, 8, `Annex ${item.annex}`), period: release.period,
    area: "national", measure: "retail_price", item: item.id, value: itemValues[item.id], unit: `${item.quantity} ${item.unit}`,
  }))
})
export const retailPeriods = [...new Set(retailRows.map(row => row.period))].sort()

export function monthlyChange(row: ExplorerRow, rows: ExplorerRow[]) {
  const previous = rows.find(candidate => candidate.period === monthOffset(row.period, -1) &&
    candidate.area === row.area && candidate.item === row.item && candidate.measure === row.measure &&
    candidate.currency === row.currency && candidate.unit === row.unit)
  return previous && previous.value !== 0 ? (row.value - previous.value) / previous.value * 100 : null
}

export const sorts = ["highest", "lowest", "change", "name"] as const
export const retailSorts = ["name", "change"] as const
export type ExplorerSort = (typeof sorts)[number]

export function basketComparison(period: string) {
  return basketRows.filter(row => row.period === period && row.area !== "national")
    .map(row => ({ ...row, change: monthlyChange(row, basketRows) }))
    .sort((a, b) => b.value - a.value)
}

export type ExplorerState = {
  view: "basket" | "retail" | "sources" | "indicators"
  period: string
  first: string
  second: string
  item: string
  sort: ExplorerSort
  category: "all" | "food" | "non-food"
  q: string
}

export function readExplorerState(params: URLSearchParams): ExplorerState {
  const requestedView = params.get("view")
  const view = requestedView === "sources" || requestedView === "retail" || requestedView === "indicators" ? requestedView : "basket"
  const periods = view === "retail" ? retailPeriods : basketPeriods
  const requestedPeriod = params.get("period") ?? ""
  const area = (key: string) => governorates.find(({ code }) => code === params.get(key))?.code ?? ""
  const first = area("first")
  const second = area("second")
  const category = params.get("category")
  const viewSorts = view === "retail" ? retailSorts : sorts
  return {
    view,
    period: periods.includes(requestedPeriod) ? requestedPeriod : periods.at(-1)!,
    first,
    second: second === first ? "" : second,
    item: retailItems.find(({ id }) => id === params.get("item"))?.id ?? "rice",
    sort: viewSorts.find(sort => sort === params.get("sort")) ?? viewSorts[0],
    category: category === "food" || category === "non-food" ? category : "all",
    q: (params.get("q") ?? "").slice(0, 80),
  }
}

export function explorerQuery(state: ExplorerState): URLSearchParams {
  return new URLSearchParams(Object.entries(state).filter(([, value]) => Boolean(value)))
}

export function explorerCsv(rows: ExplorerRow[]) {
  const includesChange = rows.some(row => row.change !== undefined)
  const header = "reporting_month,geography,measure,item,value,currency,unit,issue,page,table,source_url,publisher,source_sha256" +
    (includesChange ? ",calculated_month_on_month_percent" : "")
  const lines = rows.map(row => [row.period, row.area, row.measure, row.item, row.value, row.currency, row.unit,
    row.issue, row.page, row.table, row.url, basket.publisher, row.sha256,
    ...(includesChange ? [row.change ?? ""] : [])].map(csvCell).join(","))
  return [header, ...lines].join("\r\n") + "\r\n"
}
