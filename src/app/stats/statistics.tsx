"use client"

import Link from "next/link"
import { ArrowDown, ArrowUpRight } from "lucide-react"
import GovernorateMap from "@/components/governorate-map"
import { useLanguage } from "@/contexts/LanguageContext"
import { indicators } from "@/data/indicators"
import { indicatorLocale, statusLabels } from "@/lib/indicator-export"
import { resolveView } from "@/lib/indicator-view"

const copy = {
  ar: {
    title: "إحصاءات سوريا",
    description: "استكشف كيف تغيّر سكان سوريا واقتصادها عبر الزمن، واطّلع على القيم ومصادرها.",
    demographics: "السكان", economy: "الاقتصاد", sources: "قارن بين مصدرين", map: "خريطة سكان المحافظات",
    noOverlap: "لا توجد سنوات مشتركة",
  },
  en: {
    title: "Syria in statistics",
    description: "Explore how Syria’s population and economy have changed over time, with data and sources for every indicator.",
    demographics: "Demographics", economy: "Economy", sources: "Compare two sources", map: "Governorate population map",
    noOverlap: "No years in common",
  },
}

export default function Statistics() {
  const { language } = useLanguage()
  const labels = copy[language]
  const locale = indicatorLocale(language)
  const years = new Intl.NumberFormat(locale, { useGrouping: false })

  return (
    <main className="container mx-auto max-w-6xl space-y-9 px-4 py-8 sm:py-12">
      <header className="space-y-3">
        <h1 className="text-4xl font-bold leading-tight sm:text-6xl">{labels.title}</h1>
        <p className="max-w-2xl text-lg text-muted-foreground">{labels.description}</p>
        <a href="#governorates" className="inline-flex items-center gap-1 text-sm font-semibold text-[#03695d] underline underline-offset-4">
          {labels.map}<ArrowDown aria-hidden="true" size={16} />
        </a>
      </header>

      {(["demographics", "economy"] as const).map(topic => (
        <section key={topic} aria-labelledby={topic}>
          <h2 id={topic} className="mb-3 text-2xl font-bold">{labels[topic]}</h2>
          <div className="grid gap-3 md:grid-cols-3">
            {indicators.filter(indicator => indicator.topic === topic).map(indicator => {
              const view = resolveView(indicator, null, null)
              const last = view.rows.at(-1)
              const value = last && new Intl.NumberFormat(locale, { maximumFractionDigits: indicator.decimals }).format(last.cells[0].value)
              const edition = view.series[0].release[language]
              const comparison = view.source === "compare"
              return (
                <Link key={indicator.slug} href={`/stats/${indicator.slug}/`}
                  id={indicator.slug === "population" ? "population-history" : undefined}
                  className="group flex flex-col gap-3 rounded-xl border bg-card p-5 hover:border-[#03695d] hover:bg-[#f5faf8] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#03695d]">
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="text-lg font-bold group-hover:underline group-hover:underline-offset-4">{indicator.title[language]}</h3>
                    <ArrowUpRight aria-hidden="true" className="mt-1 shrink-0 text-[#03695d] rtl:-scale-x-100" size={18} />
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {last ? <bdi dir="ltr">{years.format(view.rows[0].year)}–{years.format(last.year)}</bdi> : labels.noOverlap} · {indicator.unit[language]}
                  </p>
                  {comparison ? (
                    <p className="mt-auto font-semibold text-[#03695d]">{labels.sources}</p>
                  ) : last && (
                    <div className="mt-auto space-y-1">
                      <p className="text-2xl font-bold"><bdi>{value}</bdi> <span className="text-sm font-medium">{indicator.unit[language]}</span></p>
                      <p className="text-xs text-muted-foreground">{years.format(last.year)} · {statusLabels[last.cells[0].status][language]} · {edition}</p>
                    </div>
                  )}
                </Link>
              )
            })}
          </div>
        </section>
      ))}
      <GovernorateMap />
    </main>
  )
}
