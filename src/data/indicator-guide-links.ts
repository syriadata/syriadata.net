import { indicatorTitles } from "./indicator-titles.mjs"
import type { SourceId } from "../lib/indicator-view"

const indicatorGuideEntries = [
  {
    source: "wfp",
    anchor: "source-wfp-syria",
    url: "https://dataviz.vam.wfp.org/the-middle-east-and-northern-africa/syrian-arab-republic/overview?current_page=1&country=syr",
    slugs: ["cost-of-living"] as const,
  },
  {
    source: "un",
    anchor: "source-un-wpp",
    url: "https://population.un.org/wpp/",
    slugs: ["population", "fertility-rate", "life-expectancy"] as const,
  },
  {
    source: "wdi",
    anchor: "source-world-bank",
    url: "https://data.worldbank.org/country/syrian-arab-republic",
    slugs: ["inflation"] as const,
  },
]

function withoutTrailingSlash(url: string) {
  return url.replace(/\/$/, "")
}

export function indicatorGuideEntry(url: string) {
  const entry = indicatorGuideEntries.find(entry => withoutTrailingSlash(entry.url) === withoutTrailingSlash(url))
  return entry ? { ...entry, indicators: entry.slugs.map(slug => ({ slug, title: indicatorTitles[slug] })) } : undefined
}

export function indicatorSourceLink(id: SourceId | "wfp", sourceUrl: string, catalog: { url: string }[]) {
  const match = indicatorGuideEntries.find(entry => entry.source === id &&
    catalog.some(item => withoutTrailingSlash(item.url) === withoutTrailingSlash(entry.url)))
  return { href: match ? `/guide/#${match.anchor}` : sourceUrl, inGuide: Boolean(match) }
}
