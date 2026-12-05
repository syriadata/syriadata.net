import IndicatorDetail from "@/app/stats/[slug]/indicator-detail"
import { indicatorSourceLink } from "@/data/indicator-guide-links"
import catalog from "@/data/guide-sources.json"
import { indicators, indicatorTopics } from "@/data/indicators"
import type { Indicator, Language } from "@/lib/indicator-view"
import { Select, panelClass } from "./controls"
import { copy } from "./copy"

const topics = Object.keys(indicatorTopics) as Indicator["topic"][]

export default function IndicatorPanel({ language, indicator, onIndicator }: {
  language: Language
  indicator: Indicator
  onIndicator: (slug: string) => void
}) {
  const guideLinks = Object.fromEntries(indicator.series.map(series =>
    [series.id, indicatorSourceLink(series.id, series.sourceUrl, catalog)]))

  return (
    <div className="space-y-5">
      <section className={panelClass} aria-label={copy[language].indicator}>
        <div className="max-w-md">
          <Select label={copy[language].indicator} value={indicator.slug} onChange={onIndicator}>
            {topics.map(topic => (
              <optgroup key={topic} label={indicatorTopics[topic][language]}>
                {indicators.filter(item => item.topic === topic).map(item => (
                  <option key={item.slug} value={item.slug}>{item.title[language]}</option>
                ))}
              </optgroup>
            ))}
          </Select>
        </div>
      </section>
      <IndicatorDetail key={indicator.slug} indicator={indicator} guideLinks={guideLinks} embedded />
    </div>
  )
}
