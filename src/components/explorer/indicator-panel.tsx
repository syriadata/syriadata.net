import IndicatorDetail from "@/app/stats/[slug]/indicator-detail"
import { indicatorSourceLink } from "@/data/indicator-guide-links"
import catalog from "@/data/guide-sources.json"
import { indicators } from "@/data/indicators"
import { explorerSubtopics, explorerSubjectCodes } from "@/data/explorer-subjects"
import type { Indicator, Language } from "@/lib/indicator-view"
import { Select, panelClass } from "./controls"
import { copy } from "./copy"

const topics = explorerSubtopics.filter(topic => indicators.some(item => explorerSubjectCodes(item.slug)[0] === topic.id))

export default function IndicatorPanel({ language, indicator, onIndicator }: {
  language: Language
  indicator: Indicator
  onIndicator: (slug: string) => void
}) {
  const guideLinks = Object.fromEntries(indicator.series.map(series =>
    [series.id, indicatorSourceLink(series.id, series.sourceUrl, catalog, indicator.slug)]))

  return (
    <div className="space-y-5">
      <section className={panelClass} aria-label={copy[language].indicator}>
        <div className="max-w-md">
          <Select label={copy[language].indicator} value={indicator.slug} onChange={onIndicator}>
            {topics.map(topic => (
              <optgroup key={topic.id} label={topic[language]}>
                {indicators.filter(item => explorerSubjectCodes(item.slug)[0] === topic.id).map(item => (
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
