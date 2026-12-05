import { basketComparison, basketPeriods, basketRows, governorates, monthlyChange, sorts, type ExplorerSort, type ExplorerState } from "@/lib/cost-explorer"
import { formatPeriod, indicatorNumberFormatter } from "@/lib/indicator-export"
import type { Language } from "@/lib/indicator-view"
import { copy } from "./copy"
import { BulletinGuideLink, Download, panelClass, Select, sortObservations, SourceLink } from "./controls"
import { BasketChart, type ChartSeries } from "./explorer-chart"

const areaNames = new Map(governorates.map(({ code, name }) => [code, name]))
const colors = ["#126957", "#a84b19", "#6743a2"]
const governoratePeriods = [...new Set(basketRows.filter(row => row.area !== "national").map(row => row.period))].sort()

export default function BasketPanel({ language, state, onChange }: {
  language: Language
  state: ExplorerState
  onChange: (selection: Partial<ExplorerState>) => void
}) {
  const t = copy[language]
  const number = indicatorNumberFormatter(language, { maximumFractionDigits: 2 })
  const signed = indicatorNumberFormatter(language, { maximumFractionDigits: 1, signDisplay: "exceptZero" })
  const month = (period: string) => formatPeriod(period, language)
  const area = (code: string) => areaNames.get(code)?.[language] ?? code
  const series: ChartSeries[] = ["national", state.first, state.second].flatMap((id, index) => id ? [{
    id,
    label: id === "national" ? t.national : area(id),
    color: colors[index],
    rows: basketRows.filter(row => row.area === id),
  }] : [])
  const ranked = sortObservations(basketComparison(state.period), state.sort, row => area(row.area), language)
  const highest = Math.max(1, ...ranked.map(row => row.value))
  const sortsByValue: Record<ExplorerSort, string> = { highest: t.highest, lowest: t.lowest, change: t.changeSort, name: t.name }
  const monthIndex = basketPeriods.indexOf(state.period)

  function areaSelect(key: "first" | "second", label: string, other: string) {
    return (
      <Select label={label} value={state[key]} onChange={value => onChange({ [key]: value })}>
        <option value="">{t.noArea}</option>
        {governorates.map(({ code, name }) => <option key={code} value={code} disabled={code === other}>{name[language]}</option>)}
      </Select>
    )
  }

  return (
    <div className="space-y-5">
      <section aria-labelledby="basket-chart-title" className={panelClass}>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 id="basket-chart-title" className="text-2xl font-bold tracking-tight text-[#103c31] sm:text-3xl">{t.basketTitle}</h2>
            <p className="mt-1 max-w-2xl text-sm text-[#526e66]">{t.basketMeasure}. {t.basketDescription}</p>
          </div>
          <Download rows={series.flatMap(line => line.rows)} filename="syria-basket-timeline" label={t.trendCsv} />
        </div>

        <div className="my-5 grid gap-3 rounded-lg bg-[#edf6f1] p-3 sm:grid-cols-3 sm:p-4">
          <Select label={t.month} value={state.period} onChange={period => onChange({ period })}>
            {[...basketPeriods].reverse().map(period => <option key={period} value={period}>{month(period)}</option>)}
          </Select>
          {areaSelect("first", t.first, state.second)}
          {areaSelect("second", t.second, state.first)}
        </div>

        <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(14rem,0.36fr)]">
          <div className="min-w-0">
            <BasketChart series={series} periods={basketPeriods} period={state.period} language={language} unit={t.chartUnit} onPeriod={period => onChange({ period })} />
            <label id="basket-chart-controls" className="mt-4 flex flex-wrap items-center gap-3 text-sm font-semibold text-[#30564a]">
              <span>{t.month}</span>
              <input aria-valuetext={month(state.period)} type="range" dir="ltr" min={0} max={basketPeriods.length - 1} value={monthIndex}
                onChange={event => onChange({ period: basketPeriods[Number(event.target.value)] })} className="min-w-20 flex-1 accent-[#126957]" />
              <bdi>{month(state.period)}</bdi>
            </label>
          </div>

          <dl className="grid gap-2 sm:grid-cols-3 lg:grid-cols-1" aria-live="polite">
            {series.map((line, index) => {
              const selected = line.rows.find(row => row.period === state.period)
              const change = selected ? monthlyChange(selected, line.rows) : null
              return (
                <div key={line.id} className={`min-w-0 rounded-lg border border-[#dbe9e3] p-3 sm:p-4 ${index ? "bg-white" : "bg-[#eaf5ee]"}`}>
                  <dt className="flex items-center gap-2 text-sm font-semibold text-[#30564a]">
                    <span className="size-2.5 rounded-full" style={{ backgroundColor: line.color }} />{line.label}
                  </dt>
                  {selected ? (
                    <dd className="mt-1.5">
                      <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                        <bdi className="text-3xl font-bold leading-none tabular-nums text-[#103c31]">{number(selected.value)}</bdi>
                        <span className="text-xs text-[#526e66]">{t.currency}</span>
                      </div>
                      <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#526e66]">
                        {change !== null ? <span><bdi>{signed(change)}%</bdi> · {t.change}</span> : <span>{t.noPrevious}</span>}
                        <SourceLink href={selected.url}>{t.source}</SourceLink>
              <BulletinGuideLink issue={selected.issue}>{t.guide} · {t.issue} {number(selected.issue)}</BulletinGuideLink>
                      </div>
                    </dd>
                  ) : <dd className="mt-2 text-sm text-[#526e66]">{t.missing}</dd>}
                </div>
              )
            })}
          </dl>
        </div>
        <details className="mt-4 rounded-lg border border-[#d9e7e1] px-3 py-2 text-sm sm:px-4">
          <summary className="cursor-pointer font-semibold text-[#176452]">{t.timelineTable}</summary>
          <table aria-label={t.basketChart} className="mt-2 w-full text-sm">
            <thead className="border-b border-[#d9e7e1] text-[#526e66]">
              <tr>
                <th scope="col" className="py-2 pe-2 text-start">{t.month}</th>
                {series.map(line => <th scope="col" key={line.id} className="py-2 ps-2 text-end">{line.label}</th>)}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ecf2ee]">
              {[...basketPeriods].reverse().map(period => (
                <tr key={period} className={period === state.period ? "bg-[#edf6f1]" : undefined}>
                  <th scope="row" className="py-2 pe-2 text-start font-semibold text-[#30564a]">{month(period)}</th>
                  {series.map(line => {
                    const entry = line.rows.find(row => row.period === period)
                    return <td key={line.id} className="py-2 ps-2 text-end tabular-nums">{entry ? <bdi>{number(entry.value)}</bdi> : <><span aria-hidden="true">—</span><span className="sr-only">{t.missing}</span></>}</td>
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </details>
        <p className="mt-4 border-t border-[#e1ebe6] pt-3 text-xs text-[#526e66]">
          {t.publisher} · {t.upstream} · {t.governorateCoverage} <bdi>{month(governoratePeriods[0])} – {month(governoratePeriods.at(-1)!)}</bdi>
        </p>
      </section>

      <section className={panelClass} aria-labelledby="basket-ranking-title">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 id="basket-ranking-title" className="text-xl font-bold text-[#103c31] sm:text-2xl">{t.ranking}</h2>
            <p className="mt-1 text-sm text-[#526e66]">{month(state.period)} · {t.currency}</p>
          </div>
          {ranked.length > 0 && (
            <div className="flex flex-wrap items-end gap-3">
              <Select label={t.sort} value={state.sort} onChange={sort => onChange({ sort: sort as ExplorerSort })}>
                {sorts.map(sort => <option key={sort} value={sort}>{sortsByValue[sort]}</option>)}
              </Select>
              <Download rows={ranked} filename={`syria-basket-governorates-${state.period}`} label={t.tableCsv} />
            </div>
          )}
        </div>
        {ranked.length > 0 ? (
          <>
            <table aria-labelledby="basket-ranking-title" className="mt-4 w-full text-sm">
              <thead className="border-b border-[#d9e7e1] text-[#526e66]">
                <tr>
                  <th scope="col" className="py-2 pe-2 text-start">{t.area}</th>
                  <th scope="col" className="py-2 text-end">{t.value}</th>
                  <th scope="col" className="max-w-32 py-2 ps-3 text-end sm:w-44">{t.change}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ecf2ee]">
                {ranked.map(row => (
                  <tr key={row.area} className={state.first === row.area || state.second === row.area ? "bg-[#edf6f1]" : undefined}>
                    <th scope="row" className="py-2.5 pe-2 text-start font-semibold text-[#173c32]">{area(row.area)}</th>
                    <td className="py-2.5">
                      <div className="flex items-center justify-end gap-3">
                        <span aria-hidden="true" className="hidden h-2 max-w-72 flex-1 rounded-full bg-[#e6f1eb] sm:block">
                          <span className="block h-full rounded-full bg-[#4b8c76]" style={{ width: `${row.value / highest * 100}%` }} />
                        </span>
                        <bdi className="min-w-[7ch] text-end tabular-nums">{number(row.value)}</bdi>
                      </div>
                    </td>
                    <td className="py-2.5 ps-3 text-end tabular-nums">
                      {row.change === null ? <><span aria-hidden="true">—</span><span className="sr-only">{t.missing}</span></> : <bdi>{signed(row.change)}%</bdi>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="mt-3 space-y-1 text-xs text-[#526e66]">
              <p>{t.changeMethod}</p>
              <SourceLink href={ranked[0].url}>{t.bulletin} · {t.issue} {number(ranked[0].issue)}</SourceLink>
              <BulletinGuideLink issue={ranked[0].issue}>{t.guide} · {t.issue} {number(ranked[0].issue)}</BulletinGuideLink>
              {ranked[0].issue === 139 && <p>{t.discrepancy}</p>}
            </div>
          </>
        ) : <p className="mt-4 rounded-lg bg-[#f0f6f2] p-4 text-sm text-[#30564a]">{t.noRanking}</p>}
      </section>
    </div>
  )
}
