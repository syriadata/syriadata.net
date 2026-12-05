import assert from "node:assert/strict"
import test from "node:test"
import { datasetsForSource, guideDatasets, guideDatasetHref } from "../src/data/guide-datasets.ts"
import { matchesGuideQuery } from "../src/lib/guide-search.ts"

test("the Guide links to the exact dated World Bank capture", () => {
  const [record] = datasetsForSource("https://data.worldbank.org/country/syrian-arab-republic/")
  assert.equal(guideDatasetHref(record.slug, record.releases[0].id), "/guide/datasets/wdi-syria-cpi-inflation/#release-2026-11-11")
  assert.equal(record.releases[0].files[0].href, "/archive/world-bank/wdi-syria-cpi-inflation/2026-12-01/response.json")
})

test("Guide search matches either language and release names", () => {
  const entry = guideDatasets.find(item => item.slug === "iom-dtm-syria-mobility-baseline")
  assert.equal(matchesGuideQuery(entry, [], "ROUND 20"), false)
  assert.equal(matchesGuideQuery(entry, [entry], "ROUND 20"), true)
  assert.equal(matchesGuideQuery(entry, [entry], "النُّزوح"), true)
  assert.equal(matchesGuideQuery(entry, [entry], "التضخم"), false)
})

test("Guide search accepts publisher acronyms and edition dates", () => {
  for (const [slug, query] of [
    ["iom-dtm-syria-mobility-baseline", "DTM"],
    ["un-wpp", "WPP"],
    ["unesco-uis-syria-sdg4", "UIS"],
    ["wdi-syria-cpi-inflation", "2026-11-11"],
  ]) {
    const dataset = guideDatasets.find(item => item.slug === slug)
    assert.equal(matchesGuideQuery(dataset, [dataset], query), true, query)
  }
})
