"use client"

import Link from "next/link"
import { useState, useSyncExternalStore } from "react"
import { ArrowDownToLine, Copy, Link2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useLanguage } from "@/contexts/LanguageContext"
import { citationForYear, csvForView, formatPeriod, indicatorNumberFormatter, statusLabels, transitionLabels } from "@/lib/indicator-export"
import { resolveView, type Indicator, type ViewSource } from "@/lib/indicator-view"
import { publicAssetPath } from "@/lib/utils"
import IndicatorChart, { seriesColors } from "./indicator-chart"

const copy = {
  ar: {
    index: "كل الإحصاءات", source: "مصدر البيانات", compare: "مقارنة الفترات المشتركة", timeline: "كامل السجل الزمني", year: "السنة", period: "الفترة", missing: "لا تتوفر قيمة", unit: "الوحدة",
    coverage: "التغطية الزمنية", selected: "القيم للسنة المختارة", empty: "لا توجد فترات متطابقة بين المصادر المختارة.",
    csv: "تنزيل CSV", citation: "نسخ الاستشهاد", share: "نسخ الرابط", copied: "تم النسخ.", manual: "انسخ النص من الحقل أدناه.",
    table: "عرض جدول البيانات", methods: "المصادر والمنهجية", publisher: "بيانات الناشر", methodology: "المنهجية",
    snapshot: "تنزيل نسخة بيانات سوريا", guide: "عرض المصدر في دليل البيانات", rounding: "تُعرض القيم حتى منزلتين عشريتين. يتضمّن ملف CSV القيم بدقّتها الأصلية.",
    scale: "بالمليون", uncertainty: "نطاق عدم اليقين المنشور",
    sourceNames: { un: "الأمم المتحدة", idb: "مكتب الإحصاء الأميركي", wdi: "مؤشرات التنمية العالمية", igme: "الأمم المتحدة / اليونيسف" },
  },
  en: {
    index: "All statistics", source: "Data source", compare: "Compare shared periods", timeline: "Full timeline", year: "Year", period: "Period", missing: "No value available", unit: "Unit",
    coverage: "Coverage", selected: "Values for the selected year", empty: "The selected sources have no matching reporting periods.",
    csv: "Download CSV", citation: "Copy citation", share: "Copy link", copied: "Copied.", manual: "Copy the text from the field below.",
    table: "View data table", methods: "Sources and methodology", publisher: "Publisher data", methodology: "Methodology",
    snapshot: "Download Syria data snapshot", guide: "View source in the data guide", rounding: "Values display up to two decimal places. The CSV keeps their original precision.",
    scale: "in millions", uncertainty: "Published uncertainty range",
    sourceNames: { un: "United Nations", idb: "U.S. Census Bureau", wdi: "World Development Indicators", igme: "UN IGME / UNICEF" },
  },
}

const indicatorSelectionEvent = "indicatorselection"
const serverLocation = () => ""

function subscribeToLocation(callback: () => void) {
  window.addEventListener("popstate", callback)
  window.addEventListener(indicatorSelectionEvent, callback)
  return () => {
    window.removeEventListener("popstate", callback)
    window.removeEventListener(indicatorSelectionEvent, callback)
  }
}

function currentLocation() {
  return window.location.href
}

function viewUrl(location: string, source: ViewSource, period: string | null, embeddedSlug: string | null) {
  const url = new URL(location)
  url.searchParams.set("source", source)
  if (embeddedSlug) {
    url.searchParams.set("view", "indicators")
    url.searchParams.set("indicator", embeddedSlug)
    if (period) url.searchParams.set("indicator-period", period)
    else url.searchParams.delete("indicator-period")
    return url
  }
  url.searchParams.delete("year")
  url.searchParams.delete("period")
  if (period) url.searchParams.set(period.length === 4 ? "year" : "period", period)
  return url
}

export default function IndicatorDetail({ indicator, guideLinks, embedded = false }: {
  indicator: Indicator
  guideLinks: Record<string, { href: string; inGuide: boolean }>
  embedded?: boolean
}) {
  const { language } = useLanguage()
  const labels = copy[language]
  const location = useSyncExternalStore(subscribeToLocation, currentLocation, serverLocation)
  const params = location ? new URL(location).searchParams : null
  const embeddedSlug = embedded ? indicator.slug : null
  const requestedPeriod = embedded ? params?.get("indicator-period") : (params?.get("period") ?? params?.get("year"))
  const view = resolveView(indicator, params?.get("source") ?? null, requestedPeriod ?? null)
  const selectedIndex = view.rows.findIndex(row => row.period === view.period)
  const selectedRow = view.rows[selectedIndex]
  const [feedback, setFeedback] = useState<{ type: "citation" | "share"; copied: boolean; location: string; language: string } | null>(null)
  const visibleFeedback = feedback?.location === location && feedback.language === language ? feedback : null
  const numbers = indicatorNumberFormatter(language, { maximumFractionDigits: indicator.decimals })
  const axisNumbers = indicatorNumberFormatter(language, { maximumFractionDigits: 2 })
  const yearOrPeriod = view.rows.some(row => row.period.length > 4) ? labels.period : labels.year
  const dateLabel = (period: string) => formatPeriod(period, language)
  const scale = indicator.slug === "population" ? 1_000_000 : 1
  const shareUrl = location ? viewUrl(location, view.source, view.period, embeddedSlug).href : ""
  const citation = citationForYear(indicator, view, language, shareUrl)

  function setSelection(source: ViewSource, period: string | null, addHistory: boolean) {
    const next = resolveView(indicator, source, period)
    const url = viewUrl(currentLocation(), next.source, next.period, embeddedSlug)
    if (addHistory) window.history.pushState(null, "", url)
    else window.history.replaceState(null, "", url)
    setFeedback(null)
    window.dispatchEvent(new Event(indicatorSelectionEvent))
  }

  function downloadCsv() {
    const objectUrl = URL.createObjectURL(new Blob([csvForView(indicator, view)], { type: "text/csv;charset=utf-8" }))
    const link = document.createElement("a")
    link.href = objectUrl
    link.download = `syria-${indicator.slug}-${view.source}.csv`
    link.click()
    window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000)
  }

  async function copyText(type: "citation" | "share", value: string) {
    let copied = false
    try {
      await navigator.clipboard.writeText(value)
      copied = true
    } catch {
      // The visible text field below supports copying without clipboard access.
    }
    setFeedback({ type, copied, location, language })
  }

  const Container = embedded ? "div" : "main"
  const Heading = embedded ? "h2" : "h1"

  return (
    <Container className={embedded ? "min-w-0 space-y-5" : "container mx-auto max-w-5xl space-y-6 px-4 py-8 sm:py-12"}>
      {!embedded && <Link href="/stats/" className="text-sm font-semibold text-[#03695d] underline underline-offset-4">{labels.index}</Link>}
      <header className="space-y-3">
        <Heading id="indicator-title" className={embedded ? "text-2xl font-bold leading-tight sm:text-3xl" : "text-3xl font-bold leading-tight sm:text-5xl"}>{indicator.question[language]}</Heading>
        <p id="indicator-description" className="max-w-3xl text-muted-foreground">{indicator.definition[language]}</p>
      </header>

      <section aria-labelledby="indicator-title" className="space-y-5 rounded-xl border bg-card p-4 sm:p-7">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b pb-4">
          {indicator.series.length > 1 ? (
            <label className="grid gap-1 text-sm font-semibold">
              {labels.source}
              <select value={view.source} onChange={event => setSelection(event.target.value as ViewSource, view.period, true)}
                className="w-full rounded-md border bg-background px-3 py-2 font-normal">
                <option value="compare">{labels.compare}</option>
                <option value="timeline">{labels.timeline}</option>
                {indicator.series.map(series => <option key={series.id} value={series.id}>{labels.sourceNames[series.id]}</option>)}
              </select>
            </label>
          ) : <p className="text-sm font-semibold">{labels.source} · {labels.sourceNames[view.series[0].id]}</p>}
          {selectedRow && (
            <p className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
              <span>{labels.unit} · {indicator.unit[language]}{scale !== 1 ? ` (${labels.scale})` : ""}</span>
              <span>{labels.coverage} · <bdi dir="ltr">{dateLabel(view.rows[0].period)}–{dateLabel(view.rows.at(-1)!.period)}</bdi></span>
            </p>
          )}
        </div>

        <ul id="indicator-legend" className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
          {view.series.map((series, index) => (
            <li key={series.id} className="flex items-center gap-2">
              <span className="w-5 border-t-2" style={{ borderColor: seriesColors[series.id] }} />
              {labels.sourceNames[series.id]}
              {view.rows.some(row => row.cells[index]?.status === "mixed") && <span className="text-muted-foreground">· {statusLabels.mixed[language]} ({transitionLabels[language]})</span>}
              {view.rows.some(row => row.cells[index]?.status === (series.id === "un" ? "medium_projection" : "projection")) && (
                <span className="inline-flex items-center gap-2 text-muted-foreground">
                  <span className="w-5 border-t-2 border-dashed" style={{ borderColor: seriesColors[series.id] }} />
                  {statusLabels[series.id === "un" ? "medium_projection" : "projection"][language]}
                </span>
              )}
            </li>
          ))}
        </ul>
        {selectedRow ? (
          <>
            <IndicatorChart view={view} valueLabel={value => axisNumbers(value / scale)} periodLabel={period => formatPeriod(period, language, true)} />
            <label className="flex items-center gap-3 text-sm font-semibold">
              {yearOrPeriod}
              <input type="range" dir="ltr" min={0} max={view.rows.length - 1} value={selectedIndex}
                aria-valuetext={dateLabel(selectedRow.period)} className="w-full accent-[#03695d]"
                onChange={event => setSelection(view.source, view.rows[Number(event.target.value)].period, false)} />
              <bdi>{dateLabel(selectedRow.period)}</bdi>
            </label>
            <dl aria-label={labels.selected} className="grid gap-3 rounded-lg bg-muted p-4 sm:grid-cols-2" aria-live="polite">
              {selectedRow.cells.map((cell, index) => cell && (
                <div key={view.series[index].id}>
                  <dt className="text-sm">{labels.sourceNames[view.series[index].id]} · {statusLabels[cell.status][language]}</dt>
                  <dd className="text-2xl font-bold tabular-nums"><bdi>{numbers(cell.value)}</bdi> <span className="text-sm font-medium">{indicator.unit[language]}</span></dd>
                  {cell.uncertainty && <dd className="mt-1 text-xs text-muted-foreground">
                    {labels.uncertainty} · <bdi dir="ltr">{numbers(cell.uncertainty.lower)}–{numbers(cell.uncertainty.upper)}</bdi>
                  </dd>}
                </div>
              ))}
            </dl>
            {indicator.decimals > 0 && <p className="text-xs text-muted-foreground">{labels.rounding}</p>}
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" type="button" onClick={downloadCsv}><ArrowDownToLine aria-hidden="true" />{labels.csv}</Button>
              <Button variant="outline" type="button" disabled={!shareUrl} onClick={() => copyText("citation", citation)}><Copy aria-hidden="true" />{labels.citation}</Button>
              <Button variant="outline" type="button" disabled={!shareUrl} onClick={() => copyText("share", shareUrl)}><Link2 aria-hidden="true" />{labels.share}</Button>
            </div>
            <div role="status" className={visibleFeedback ? "text-sm" : "sr-only"}>
              {visibleFeedback && (visibleFeedback.copied ? labels.copied : labels.manual)}
            </div>
            {visibleFeedback && !visibleFeedback.copied && (
              <textarea rows={visibleFeedback.type === "citation" ? 5 : 2} readOnly dir="auto"
                aria-label={visibleFeedback.type === "citation" ? labels.citation : labels.share}
                value={visibleFeedback.type === "citation" ? citation : shareUrl}
                onFocus={event => event.currentTarget.select()} className="w-full rounded-md border bg-background p-2 text-sm" />
            )}
            <details>
              <summary className="cursor-pointer font-semibold">{labels.table}</summary>
              <div className="max-h-96 overflow-auto">
                <table className="mt-2 w-full text-start text-sm tabular-nums">
                  <thead><tr className="border-b">
                    <th scope="col" className="p-2 text-start">{yearOrPeriod}</th>
                    {view.series.map(series => <th key={series.id} scope="col" className="p-2 text-start">{labels.sourceNames[series.id]} ({indicator.unit[language]})</th>)}
                  </tr></thead>
                  <tbody>{view.rows.map(row => (
                    <tr key={row.period} className={row.period === view.period ? "border-b bg-muted" : "border-b"}>
                      <th scope="row" className="p-2 text-start">{dateLabel(row.period)}</th>
                      {row.cells.map((cell, index) => (
                        <td key={view.series[index].id} className="p-2">
                          {cell ? (
                            <>
                              <bdi>{numbers(cell.value)}</bdi>
                              {cell.status !== "published" && <span className="block text-xs text-muted-foreground">{statusLabels[cell.status][language]}</span>}
                            </>
                          ) : <span className="text-muted-foreground">{labels.missing}</span>}
                        </td>
                      ))}
                    </tr>
                  ))}</tbody>
                </table>
              </div>
            </details>
          </>
        ) : <p role="status">{labels.empty}</p>}
      </section>

      <section className="space-y-3" aria-labelledby="source-methods">
        <h2 id="source-methods" className="text-xl font-bold">{labels.methods}</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {view.series.map(series => (
            <article key={series.id} className="space-y-2 rounded-lg border p-4 text-sm">
              <h3 className="font-bold">{series.publisher[language]}</h3>
              <p>{series.release[language]}</p>
              <p className="text-muted-foreground">{series.method[language]}</p>
              <div className="flex flex-wrap gap-x-4 gap-y-2 underline underline-offset-4">
                <a href={series.sourceUrl}>{labels.publisher}</a>
                <a href={series.methodologyUrl}>{labels.methodology}</a>
                <a href={series.termsUrl}>{series.terms[language]}</a>
                <a href={publicAssetPath(series.snapshotPath)} download>{labels.snapshot}</a>
                {guideLinks[series.id]?.inGuide && <Link href={guideLinks[series.id].href}>{labels.guide}</Link>}
              </div>
            </article>
          ))}
        </div>
      </section>
    </Container>
  )
}
