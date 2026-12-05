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
    source: "idb",
    anchor: "source-census-idb",
    url: "https://www.census.gov/programs-surveys/international-programs/about/idb.html",
    slugs: ["population", "fertility-rate", "life-expectancy", "infant-mortality", "under-five-mortality"] as const,
  },
  {
    source: "igme",
    anchor: "source-unicef-syria",
    url: "https://data.unicef.org/country/syr/",
    slugs: ["infant-mortality", "under-five-mortality", "basic-drinking-water"] as const,
  },
  {
    source: "wdi",
    anchor: "source-world-bank",
    url: "https://data.worldbank.org/country/syrian-arab-republic",
    slugs: ["inflation", "electricity-access", "basic-drinking-water"] as const,
  },
]

function withoutTrailingSlash(url: string) {
  return url.replace(/\/$/, "")
}

export function indicatorGuideEntry(url: string) {
  const entry = indicatorGuideEntries.find(entry => withoutTrailingSlash(entry.url) === withoutTrailingSlash(url))
  return entry ? { ...entry, indicators: entry.slugs.map(slug => ({ slug, title: indicatorTitles[slug] })) } : undefined
}

export function indicatorSourceLink(id: SourceId | "wfp", sourceUrl: string, catalog: { url: string }[], indicatorSlug?: string) {
  if (id === "wdi" && indicatorSlug === "inflation") {
    return { href: "/guide/datasets/wdi-syria-cpi-inflation/#release-2026-11-11", inGuide: true }
  }
  if (id === "un" && indicatorSlug) return { href: "/guide/datasets/un-wpp/#release-2024", inGuide: true }
  if (id === "idb" && indicatorSlug) return { href: "/guide/datasets/us-census-idb/#release-2026-11", inGuide: true }
  if (id === "wfp") return { href: "/guide/datasets/wfp-syria-market-bulletins/", inGuide: true }
  const match = indicatorGuideEntries.find(entry => entry.source === id &&
    catalog.some(item => withoutTrailingSlash(item.url) === withoutTrailingSlash(entry.url)))
  return { href: match ? `/guide/#${match.anchor}` : sourceUrl, inGuide: Boolean(match) }
}
