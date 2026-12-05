"use client"

import Link from "next/link"
import GovernorateMap from "@/components/governorate-map"
import { useLanguage } from "@/contexts/LanguageContext"
import { indicators } from "@/data/indicators"
import { explorerSubtopics, filterExplorerItems, subjectDomains } from "@/data/explorer-subjects"
import { formatPeriod, indicatorNumberFormatter, statusLabels } from "@/lib/indicator-export"
import { resolveView } from "@/lib/indicator-view"

const copy = {
  ar: { topics: "الموضوعات", subtopics: "المواضيع الفرعية", all: "الكل", empty: "لا توجد بيانات منشورة في هذا الموضوع بعد.", sources: "قارن بين مصدرين", map: "خريطة سكان المحافظات", basket: "تكلفة المعيشة", retail: "أسعار السلع", noOverlap: "لا توجد سنوات مشتركة" },
  en: { topics: "Topics", subtopics: "Subtopics", all: "All", empty: "No published data in this topic yet.", sources: "Compare two sources", map: "Governorate population map", basket: "Cost of living", retail: "Retail prices", noOverlap: "No years in common" },
}
const card = "flex flex-col gap-2 rounded-xl border bg-card p-5 hover:border-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
const legacyAnchors: Record<string, string> = { population: "population-history", "fertility-rate": "demographics", "electricity-access": "services", inflation: "economy" }

export default function Statistics({ subject, target, onSubject }: { subject: string | null; target: string | null; onSubject: (id: string | null) => void }) {
  const { language } = useLanguage()
  const t = copy[language]
  const domain = subject?.slice(0, 1)
  const subtopics = explorerSubtopics.filter(item => item.id.startsWith(domain ?? ""))
  const extra = [
    { slug: "cost-of-living", title: t.basket, href: "/stats/cost-of-living/" },
    { slug: "retail-prices", title: t.retail, href: "/stats/cost-of-living/?view=retail" },
    { slug: "governorates", title: t.map, href: "/stats/#governorates" },
  ]
  const visible = filterExplorerItems(indicators, subject)
  const visibleExtra = filterExplorerItems(extra, subject)
  return (
    <div className="space-y-5">
      <div className="my-4 flex flex-wrap gap-2" role="group" aria-label={t.topics}>
        {[{ id: null, ar: copy.ar.all, en: copy.en.all }, ...subjectDomains].map(item => (
          <button key={item.id ?? "all"} type="button" aria-pressed={(domain ?? null) === item.id}
            onClick={() => onSubject(item.id)} className="rounded-full border bg-card px-4 py-2 text-sm aria-pressed:bg-[#103d33] aria-pressed:text-white">
            {item[language]}
          </button>
        ))}
      </div>
      {domain && subtopics.length > 0 && (
        <label className="grid max-w-xs gap-2 text-sm font-semibold">
          {t.subtopics}
          <select value={subject ?? domain} onChange={event => onSubject(event.target.value)} className="rounded-lg border bg-card p-2">
            <option value={domain}>{t.all}</option>
            {subtopics.map(item => <option key={item.id} value={item.id}>{item[language]}</option>)}
          </select>
        </label>
      )}
      {!visible.length && !visibleExtra.length && <p role="status">{t.empty}</p>}
      <div className="grid gap-3 md:grid-cols-3">
        {visible.map(indicator => {
          const view = resolveView(indicator, null, null)
          const last = view.rows.at(-1)
          const cell = last?.cells[0]
          return (
            <Link key={indicator.slug} id={legacyAnchors[indicator.slug]} href={`/stats/${indicator.slug}/`} className={card}>
              <h2 className="text-lg font-bold">{indicator.title[language]}</h2>
              <p className="text-sm text-muted-foreground">
                {last ? <bdi dir="ltr">{formatPeriod(view.rows[0].period, language)}–{formatPeriod(last.period, language)}</bdi> : t.noOverlap} · {indicator.unit[language]}
              </p>
              {view.source === "compare" ? <p className="font-semibold">{t.sources}</p> : cell && last && (
                <p className="text-sm">
                  <bdi className="font-bold">{indicatorNumberFormatter(language, { maximumFractionDigits: indicator.decimals })(cell.value)}</bdi>
                  {" · "}{formatPeriod(last.period, language)}{" · "}{statusLabels[cell.status][language]}{" · "}{view.series[0].release[language]}
                </p>
              )}
            </Link>
          )
        })}
        {visibleExtra.map(item => <Link key={item.slug} className={card} href={item.href}><h2 className="text-lg font-bold">{item.title}</h2></Link>)}
      </div>
      {(target === "governorates" || visibleExtra.some(item => item.slug === "governorates")) && <GovernorateMap />}
    </div>
  )
}
