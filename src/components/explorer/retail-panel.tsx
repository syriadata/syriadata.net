import { retailItems, retailPeriods, retailRows, retailSorts, monthlyChange, type ExplorerSort, type ExplorerState, type RetailItem } from "@/lib/cost-explorer"
import { formatPeriod, indicatorNumberFormatter } from "@/lib/indicator-export"
import type { Language } from "@/lib/indicator-view"
import { copy } from "./copy"
import { BulletinGuideLink, Download, panelClass, Select, selectClass, sortObservations, SourceLink } from "./controls"

const arabicUnits: Record<string, string> = { kg: "كغ", L: "لتر", eggs: "بيضة", packet: "ربطة", ml: "مل", GB: "غيغابايت", piece: "قطعة", pcs: "قطع" }
const unitsEn: Record<string, string> = { eggs: "eggs", pcs: "pieces" }
const itemById = new Map(retailItems.map(item => [item.id, item]))

function normalizeSearch(value: string) {
  return value.trim().toLowerCase().replace(/[\u0610-\u061a\u064b-\u065f]/g, "").replace(/[أإآ]/g, "ا")
}

export default function RetailPanel({ language, state, onChange }: {
  language: Language
  state: ExplorerState
  onChange: (selection: Partial<ExplorerState>) => void
}) {
  const t = copy[language]
  const number = indicatorNumberFormatter(language, { maximumFractionDigits: 2 })
  const signed = indicatorNumberFormatter(language, { maximumFractionDigits: 1, signDisplay: "exceptZero" })
  const month = (period: string) => formatPeriod(period, language)
  const unit = (item: RetailItem) => `${number(item.quantity)} ${language === "ar" ? arabicUnits[item.unit] : (unitsEn[item.unit] ?? item.unit)}`
  const item = itemById.get(state.item)!
  const series = retailRows.filter(row => row.item === item.id)
  const max = Math.max(1, ...series.map(row => row.value))
  const query = normalizeSearch(state.q)
  const rows = retailRows.flatMap(row => {
    if (row.period !== state.period) return []
    const item = itemById.get(row.item)!
    const category = item.annex === 1 ? "food" : "non-food"
    if (state.category !== "all" && category !== state.category) return []
    if (!normalizeSearch(`${item.ar} ${item.en}`).includes(query)) return []
    return [{ ...row, itemInfo: item, change: monthlyChange(row, retailRows) }]
  })
  const sorted = sortObservations(rows, state.sort, row => row.itemInfo[language], language)
  const sortNames = { change: t.changeSort, name: t.name }
  const source = retailRows.find(row => row.period === state.period)

  return (
    <div className="space-y-5">
      <section aria-labelledby="retail-chart-title" className={panelClass}>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 id="retail-chart-title" className="text-2xl font-bold tracking-tight text-[#103c31] sm:text-3xl">{t.priceTitle}</h2>
            <p className="mt-1 max-w-2xl text-sm text-[#526e66]">{t.priceDescription}</p>
          </div>
          <Download rows={series} filename={`syria-retail-${item.id}`} label={t.trendCsv} />
        </div>
        <div className="mt-5 grid gap-4 md:grid-cols-[minmax(12rem,0.33fr)_minmax(0,1fr)]">
          <div className="space-y-3 rounded-lg bg-[#edf6f1] p-4">
            <Select label={t.item} value={item.id} onChange={item => onChange({ item })}>
              {retailItems.map(item => <option key={item.id} value={item.id}>{item[language]}</option>)}
            </Select>
            <p className="text-sm text-[#526e66]">{t.unit} · <bdi>{unit(item)}</bdi></p>
          </div>
          <div className="min-w-0 rounded-lg border border-[#d9e7e1] p-4">
            <h3 className="font-semibold text-[#30564a]">{t.itemTrend} · {item[language]}</h3>
            <p className="mt-1 text-xs text-[#526e66]">{t.currency}</p>
            <ul className="mt-4 space-y-3">
              {series.map(row => (
                <li key={row.period} className="grid items-center gap-x-3 gap-y-1 sm:grid-cols-[7.5rem_1fr_auto]">
                  <span className="text-sm font-medium text-[#30564a]">{month(row.period)}</span>
                  <span aria-hidden="true" className="h-3 rounded-full bg-[#e7f2eb]">
                    <span className="block h-full rounded-full bg-[#39836b]" style={{ width: `${row.value / max * 100}%` }} />
                  </span>
                  <span className="flex items-center justify-between gap-2 text-sm sm:min-w-24 sm:justify-end">
                    <bdi className="font-bold tabular-nums text-[#103c31]">{number(row.value)}</bdi>
                    <SourceLink href={row.url}>{t.source}</SourceLink>
              <BulletinGuideLink issue={row.issue}>{t.guide} · {t.issue} {number(row.issue)}</BulletinGuideLink>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section aria-labelledby="retail-table-title" className={panelClass}>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 id="retail-table-title" className="text-xl font-bold text-[#103c31] sm:text-2xl">{t.retailList}</h2>
            <p className="mt-1 text-sm text-[#526e66]">{t.national} · {t.currency}</p>
          </div>
          <Download rows={sorted} filename={`syria-retail-prices-${state.period}`} label={t.tableCsv} />
        </div>
        <div className="my-4 grid items-end gap-3 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <label className="grid gap-1.5 text-sm font-semibold text-[#30564a]">
            {t.search}
            <input type="search" value={state.q} maxLength={80} onChange={event => onChange({ q: event.target.value })}
              placeholder={t.searchPlaceholder} className={selectClass} />
          </label>
          <Select label={t.month} value={state.period} onChange={period => onChange({ period })}>
            {[...retailPeriods].reverse().map(period => <option key={period} value={period}>{month(period)}</option>)}
          </Select>
          <Select label={t.category} value={state.category} onChange={category => onChange({ category: category as ExplorerState["category"] })}>
            <option value="all">{t.all}</option>
            <option value="food">{t.food}</option>
            <option value="non-food">{t.nonFood}</option>
          </Select>
          <Select label={t.sort} value={state.sort} onChange={sort => onChange({ sort: sort as ExplorerSort })}>
            {retailSorts.map(sort => <option key={sort} value={sort}>{sortNames[sort]}</option>)}
          </Select>
        </div>
        {sorted.length > 0 ? (
          <table aria-labelledby="retail-table-title" className="w-full text-sm">
            <thead className="border-b border-[#d9e7e1] text-[#526e66]">
              <tr>
                <th scope="col" className="py-2 pe-2 text-start">{t.item}</th>
                <th scope="col" className="py-2 pe-2 text-start">{t.unit}</th>
                <th scope="col" className="py-2 text-end">{t.price}</th>
                <th scope="col" className="py-2 ps-2 text-end sm:w-44">{t.change}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ecf2ee]">
              {sorted.map(row => (
                <tr key={row.item} className={state.item === row.item ? "bg-[#edf6f1]" : undefined}>
                  <th scope="row" className="py-2 pe-2 text-start">
                    <button type="button" aria-pressed={state.item === row.item} onClick={() => onChange({ item: row.item })}
                      className="min-h-8 text-start font-semibold text-[#176452] underline decoration-[#9dbeb0] underline-offset-2">
                      {row.itemInfo[language]}
                    </button>
                  </th>
                  <td className="py-2 pe-2 text-[#526e66]"><bdi>{unit(row.itemInfo)}</bdi></td>
                  <td className="py-2 text-end tabular-nums"><bdi>{number(row.value)}</bdi></td>
                  <td className="py-2 ps-2 text-end tabular-nums">{row.change === null ? <><span aria-hidden="true">—</span><span className="sr-only">{t.missing}</span></> : <bdi>{signed(row.change)}%</bdi>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : <p role="status" className="rounded-lg bg-[#f0f6f2] p-4 text-sm text-[#30564a]">{t.emptySearch}</p>}
        {source && (
          <div className="mt-4 space-y-1 text-xs text-[#526e66]">
            <p>{t.changeMethod}</p>
            <SourceLink href={source.url}>{t.bulletin} · {t.issue} {number(source.issue)} · {t.annex}</SourceLink>
              <BulletinGuideLink issue={source.issue}>{t.guide} · {t.issue} {number(source.issue)}</BulletinGuideLink>
          </div>
        )}
      </section>
    </div>
  )
}
