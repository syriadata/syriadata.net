import assert from "node:assert/strict"
import test from "node:test"
import { resolveView, chartSegments } from "../src/lib/indicator-view.ts"
import { csvForView, citationForYear } from "../src/lib/indicator-export.ts"

const series = (id, observations) => ({
  id, release: { en: "2026 release", ar: "إصدار ٢٠٢٦" },
  publisher: { en: id, ar: id }, sourceUrl: `https://example.test/${id}`,
  observations: observations.map(([year, value, status = "estimate"]) => ({ year, value, status })),
})
const un = series("un", [[2022, 0], [2023, 5], [2024, 4.1234, "medium_projection"]])
const idb = series("idb", [[2020, -2], [2022, 8], [2024, 9]])
const indicator = {
  slug: "population", title: { en: "Population", ar: "عدد السكان" },
  unit: { en: "people", ar: "نسمة" }, series: [un, idb],
}

test("comparison uses only shared years, including zero, and resolves a tie earlier", () => {
  const view = resolveView(indicator, "compare", "2023")
  assert.deepEqual(view.rows.map(row => row.year), [2022, 2024])
  assert.equal(view.year, 2022)
  assert.equal(view.rows[0].cells[0].value, 0)
  assert.deepEqual(view.rows[1].cells[0], { year: 2024, value: 4.1234, status: "medium_projection" })
})

test("single series shows all its years, and invalid parameters use defaults", () => {
  assert.deepEqual(resolveView(indicator, "idb", "2020").rows.map(row => row.year), [2020, 2022, 2024])
  const fallback = resolveView(indicator, "unknown", "2022junk")
  assert.equal(fallback.source, "compare")
  assert.equal(fallback.year, 2024)
  assert.equal(resolveView({ ...indicator, series: [un] }, "compare", null).source, "un")
  const empty = resolveView({ ...indicator, series: [un, series("idb", [[1999, 10]])] }, null, null)
  assert.deepEqual(empty.rows, [])
  assert.equal(empty.year, null)
})

test("chart breaks at missing years and joins the estimate to the first projection", () => {
  const observations = [...un.observations, { year: 2026, value: 2, status: "medium_projection" }]
  assert.deepEqual(chartSegments(observations).map(({ projected, points }) =>
    [projected, points.map(point => point.year)]), [[false, [2022, 2023]], [true, [2023, 2024]], [true, [2026]]])
})

test("exports follow the selection and preserve precision and release metadata", () => {
  const view = resolveView(indicator, "compare", "2024")
  const csv = csvForView(indicator, view)
  assert.match(csv, /2024,un,4\.1234,people,medium_projection,2026 release,https:\/\/example\.test\/un/)
  assert.match(csv, /2024,idb,9,people,estimate,2026 release,https:\/\/example\.test\/idb/)
  assert.doesNotMatch(csvForView(indicator, resolveView(indicator, "un", "2024")), /,idb,/)
  const shareUrl = "https://syriadata.net/stats/population/?source=compare&year=2024"
  for (const language of ["ar", "en"]) {
    const citation = citationForYear(indicator, view, language, shareUrl)
    for (const fragment of [shareUrl, un.sourceUrl, idb.sourceUrl, indicator.unit[language], un.release[language]]) {
      assert.ok(citation.includes(fragment), fragment)
    }
    assert.match(citation, language === "en" ? /2024.*4\.1234.*Medium projection/ : /٢٠٢٤.*٤٫١٢٣٤.*الإسقاط المتوسط/)
  }
})

test("guide links use stable publisher anchors and fall back after a catalog refresh", async () => {
  const { indicatorGuideEntry, indicatorSourceLink } = await import("../src/data/indicator-guide-links.ts")
  const catalog = [{ url: "https://population.un.org/wpp/" }, { url: "https://data.worldbank.org/country/syrian-arab-republic/" }]
  assert.deepEqual(indicatorGuideEntry(catalog[0].url).slugs, ["population", "fertility-rate", "life-expectancy"])
  assert.deepEqual(indicatorGuideEntry(catalog[1].url).slugs, ["inflation"])
  assert.deepEqual(indicatorSourceLink("un", catalog[0].url, catalog), { href: "/guide/#source-un-wpp", inGuide: true })
  assert.deepEqual(indicatorSourceLink("wdi", "https://publisher.test/series", []), {
    href: "https://publisher.test/series", inGuide: false,
  })
})

test("the published IDB citation describes the unresolved transition in both languages", () => {
  const mixed = series("idb", [[2026, 21215255, "mixed"]])
  const view = resolveView({ ...indicator, series: [mixed] }, null, null)
  assert.match(citationForYear(indicator, view, "en", "https://example.test/"), /transition year unspecified/)
  assert.match(citationForYear(indicator, view, "ar", "https://example.test/"), /سنة الانتقال غير محدّدة/)
})
