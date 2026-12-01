import type { Indicator, IndicatorView, Language, Status } from "./indicator-view"

export const statusLabels: Record<Status, Record<Language, string>> = {
  estimate: { ar: "تقدير", en: "Estimate" },
  medium_projection: { ar: "الإسقاط المتوسط", en: "Medium projection" },
  mixed: { ar: "تقديرات وإسقاطات", en: "Estimates and projections" },
  published: { ar: "قيمة منشورة", en: "Published value" },
}

export const transitionLabels = { ar: "سنة الانتقال غير محدّدة", en: "transition year unspecified" }

export function indicatorLocale(language: Language) {
  return language === "ar" ? "ar-SY-u-nu-arab" : "en"
}

function csvCell(value: string | number) {
  const text = String(value)
  return /[",\r\n]/.test(text) ? '"' + text.replaceAll('"', '""') + '"' : text
}

export function csvForView(indicator: Indicator, view: IndicatorView): string {
  const rows = view.rows.flatMap(row => row.cells.map((cell, index) => {
    const series = view.series[index]
    return [row.year, series.id, cell.value, indicator.unit.en, cell.status, series.release.en, series.sourceUrl, series.publisher.en]
      .map(csvCell).join(",")
  }))
  return ["year,source,value,unit,status,release,source_url,publisher", ...rows].join("\r\n") + "\r\n"
}

export function citationForYear(indicator: Indicator, view: IndicatorView, language: Language, shareUrl: string): string {
  const row = view.rows.find(item => item.year === view.year)
  if (!row) return ""
  const numbers = new Intl.NumberFormat(indicatorLocale(language), { useGrouping: false, maximumFractionDigits: 20 })
  const title = language === "ar" ? `سوريا، ${indicator.title.ar}` : `Syria, ${indicator.title.en}`
  const lines = row.cells.map((cell, index) => {
    const { publisher, release, sourceUrl } = view.series[index]
    const status = cell.status === "mixed"
      ? `${statusLabels.mixed[language]} · ${transitionLabels[language]}`
      : statusLabels[cell.status][language]
    return `${title} (${numbers.format(row.year)}). ${numbers.format(cell.value)} ${indicator.unit[language]} (${status}). ${publisher[language]}, ${release[language]}. ${sourceUrl}`
  })
  return [...lines, shareUrl].join("\n")
}
