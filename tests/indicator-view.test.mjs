import assert from "node:assert/strict"
import test from "node:test"
import { resolveView, chartSegments } from "../src/lib/indicator-view.ts"
import { csvForView, citationForYear, indicatorNumberFormatter } from "../src/lib/indicator-export.ts"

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
    assert.match(citation, language === "en" ? /2024.*4\.1234.*Medium projection/ : /٢٠٢٤.*٤\.١٢٣٤.*الإسقاط المتوسط/)
  }
})

test("guide links use stable publisher anchors and fall back after a catalog refresh", async () => {
  const { indicatorGuideEntry, indicatorSourceLink } = await import("../src/data/indicator-guide-links.ts")
  const catalog = [{ url: "https://population.un.org/wpp/" }, { url: "https://data.worldbank.org/country/syrian-arab-republic/" }]
  assert.deepEqual(indicatorGuideEntry(catalog[0].url).slugs, ["population", "fertility-rate", "life-expectancy"])
  assert.deepEqual(indicatorGuideEntry(catalog[1].url).slugs, ["inflation", "electricity-access", "basic-drinking-water"])
  assert.deepEqual(indicatorSourceLink("un", catalog[0].url, catalog), { href: "/guide/#source-un-wpp", inGuide: true })
  assert.deepEqual(indicatorSourceLink("un", catalog[0].url, catalog, "population"), {
    href: "/guide/datasets/un-wpp/#release-2024", inGuide: true,
  })
  assert.deepEqual(indicatorSourceLink("idb", "https://publisher.test/idb", [], "population"), {
    href: "/guide/datasets/us-census-idb/#release-2026-11", inGuide: true,
  })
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

test("full timeline keeps source-only periods and compares only identical periods", () => {
  const first = series("un", [[2024, 3], [2025, 4]])
  const second = {
    ...series("idb", []),
    observations: [
      { period: "2024-09-09", value: 7, status: "estimate" },
      { period: "2025", value: 8, status: "estimate" },
      { period: "2026-01", value: 9, status: "estimate" },
    ],
  }
  const mixed = { ...indicator, series: [first, second] }
  const full = resolveView(mixed, "timeline", "2024-09-09")
  assert.equal(full.period, "2024-09-09")
  assert.deepEqual(full.rows.map(row => [row.period, row.cells.map(cell => cell?.value ?? null)]), [
    ["2024", [3, null]], ["2024-09-09", [null, 7]], ["2025", [4, 8]], ["2026-01", [null, 9]],
  ])
  assert.deepEqual(resolveView(mixed, "compare", null).rows.map(row => row.period), ["2025"])
  assert.match(csvForView(mixed, full), /2024-09-09,idb,7/)
  assert.doesNotMatch(citationForYear(mixed, full, "en", ""), /https:\/\/example\.test\/un/)
  assert.equal(resolveView(mixed, "timeline", "2024-02-30").period, "2026-01")
  const disjoint = { ...indicator, series: [first, series("idb", [[2026, 8]])] }
  assert.equal(resolveView(disjoint, "timeline", null).rows.length, 3)
  assert.equal(resolveView(disjoint, "compare", null).rows.length, 0)
})

test("monthly and daily chart segments preserve gaps and precision changes", () => {
  const points = ["2024-02-29", "2024-03-01", "2024-03", "2024-04", "2024-06"]
    .map(period => ({ period, value: 1, status: "published" }))
  assert.deepEqual(chartSegments(points).map(segment => segment.points.length), [2, 2, 1])
})


test("Arabic numbers use a dot for decimals with a distinct thousands separator", () => {
  const options = { maximumFractionDigits: 2 }
  assert.equal(indicatorNumberFormatter("ar", options)(24926.88), "٢٤٬٩٢٦.٨٨")
  assert.equal(indicatorNumberFormatter("en", options)(24926.88), "24,926.88")
})
