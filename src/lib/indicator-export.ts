import { csvCell } from "./csv.mjs"
import type { Indicator, IndicatorView, Language, Status } from "./indicator-view"

export const statusLabels: Record<Status, Record<Language, string>> = {
  estimate: { ar: "تقدير", en: "Estimate" },
  projection: { ar: "إسقاط", en: "Projection" },
  medium_projection: { ar: "الإسقاط المتوسط", en: "Medium projection" },
  mixed: { ar: "تقديرات وإسقاطات", en: "Estimates and projections" },
  published: { ar: "قيمة منشورة", en: "Published value" },
}

export const transitionLabels = { ar: "سنة الانتقال غير محدّدة", en: "transition year unspecified" }

function indicatorLocale(language: Language) {
  return language === "ar" ? "ar-SY-u-nu-arab" : "en"
}

export function indicatorNumberFormatter(language: Language, options: Intl.NumberFormatOptions = {}) {
  const formatter = new Intl.NumberFormat(indicatorLocale(language), options)
  if (language === "en") return formatter.format
  return (value: number) => formatter.format(value).replace("٫", ".")
}

export function formatPeriod(period: string, language: Language, short = false) {
  const locale = indicatorLocale(language)
  if (period.length === 4) return indicatorNumberFormatter(language, { useGrouping: false })(Number(period))
  const date = new Date(`${period.length === 7 ? period + "-01" : period}T00:00:00Z`)
  return new Intl.DateTimeFormat(locale, {
    timeZone: "UTC", year: "numeric", month: short ? "short" : "long",
    day: period.length === 10 ? "numeric" : undefined,
  }).format(date)
}

export function csvForView(indicator: Indicator, view: IndicatorView): string {
  const includesUncertainty = view.rows.some(row => row.cells.some(cell => cell?.uncertainty))
  const rows = view.rows.flatMap(row => row.cells.flatMap((cell, index) => {
    if (!cell) return []
    const series = view.series[index]
    return [row.period, series.id, cell.value, indicator.unit.en, cell.status, series.release.en, series.sourceUrl, series.publisher.en,
      ...(includesUncertainty ? [cell.uncertainty?.lower ?? "", cell.uncertainty?.upper ?? ""] : [])]
      .map(csvCell).join(",")
  }))
  const periodColumn = view.rows.some(row => row.period.length > 4) ? "period" : "year"
  const bounds = includesUncertainty ? ",uncertainty_lower,uncertainty_upper" : ""
  return [`${periodColumn},source,value,unit,status,release,source_url,publisher${bounds}`, ...rows].join("\r\n") + "\r\n"
}

export function citationForYear(indicator: Indicator, view: IndicatorView, language: Language, shareUrl: string): string {
  const row = view.rows.find(item => item.period === view.period)
  if (!row) return ""
  const numbers = indicatorNumberFormatter(language, { useGrouping: false, maximumFractionDigits: 20 })
  const title = language === "ar" ? `سوريا، ${indicator.title.ar}` : `Syria, ${indicator.title.en}`
  const lines = row.cells.flatMap((cell, index) => {
    if (!cell) return []
    const { publisher, release, sourceUrl } = view.series[index]
    const status = cell.status === "mixed"
      ? `${statusLabels.mixed[language]} · ${transitionLabels[language]}`
      : statusLabels[cell.status][language]
    return `${title} (${formatPeriod(row.period, language)}). ${numbers(cell.value)} ${indicator.unit[language]} (${status}). ${publisher[language]}, ${release[language]}. ${sourceUrl}`
  })
  return [...lines, shareUrl].join("\n")
}
