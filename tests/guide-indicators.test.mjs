import assert from "node:assert/strict"
import test from "node:test"
import { resolveView, chartSegments } from "../src/lib/indicator-view.ts"
import { csvForView } from "../src/lib/indicator-export.ts"

const published = async slug => (await import("../src/data/indicators.ts")).indicators.find(item => item.slug === slug)

test("fertility and life expectancy compare the same years and preserve publisher coverage", async () => {
  for (const [slug, census2026] of [["fertility-rate", 2.6], ["life-expectancy", 74.63]]) {
    const indicator = await published(slug)
    const view = resolveView(indicator, "compare", null)
    assert.deepEqual(view.series.map(series => series.id), ["un", "idb"])
    assert.deepEqual([view.rows[0].year, view.rows.at(-1).year, view.year], [2004, 2100, 2026])
    assert.equal(view.rows.find(row => row.year === 2026).cells[1].value, census2026)
    assert.equal(resolveView(indicator, "un", null).rows[0].year, 1950)
    assert.equal(view.rows.at(-1).cells[1].status, "projection")
  }
})

test("child mortality distinguishes age groups, source coverage and published uncertainty", async () => {
  for (const [slug, firstYear, unicef2024, census2024] of [
    ["infant-mortality", 1955, 17.6741442924605, 18.47],
    ["under-five-mortality", 1953, 18.4432727344428, 22.33],
  ]) {
    const indicator = await published(slug)
    const comparison = resolveView(indicator, "compare", null)
    assert.deepEqual(comparison.series.map(series => series.id), ["igme", "idb"])
    assert.deepEqual([comparison.rows[0].year, comparison.year, comparison.rows.at(-1).year], [2004, 2024, 2024])
    assert.deepEqual(comparison.rows.at(-1).cells.map(cell => cell.value), [unicef2024, census2024])
    assert.deepEqual([resolveView(indicator, "igme", null).rows[0].year, resolveView(indicator, "timeline", null).rows.at(-1).year], [firstYear, 2100])
    assert.ok(comparison.rows.at(-1).cells[0].uncertainty.lower < unicef2024)
    assert.match(csvForView(indicator, comparison), /uncertainty_lower,uncertainty_upper/)
  }
})

test("essential services keep their source definitions and omit unavailable years", async () => {
  const electricity = await published("electricity-access")
  const water = await published("basic-drinking-water")
  for (const indicator of [electricity, water]) {
    const view = resolveView(indicator, null, null)
    assert.equal(indicator.topic, "services")
    assert.deepEqual([view.rows[0].year, view.rows.at(-1).year], [2000, 2024])
    assert.equal(view.series[0].id, "wdi")
  }
  assert.equal(resolveView(electricity, null, null).rows.at(-1).cells[0].value, 89.3)
  assert.equal(resolveView(water, null, null).rows.at(-1).cells[0].value, 94.1259941580026)
  assert.match(water.series[0].publisher.en, /WHO\/UNICEF/)
  assert.match(water.title.en, /at least basic/i)
  assert.match(water.definition.en, /includes safely managed/)
})

test("Census projections use a dashed chart segment without labeling them UN medium projections", () => {
  const points = [{ year: 2026, value: 18, status: "mixed" }, { year: 2027, value: 17, status: "projection" }]
  assert.deepEqual(chartSegments(points).map(segment => segment.projected), [false, true])
})

test("the explorer recognizes an indicators link while preserving basket filters", async () => {
  const { readExplorerState } = await import("../src/lib/cost-explorer.ts")
  const state = readExplorerState(new URLSearchParams("view=indicators&period=2025-08&first=SY02"))
  assert.equal(state.view, "indicators")
  assert.equal(state.period, "2025-08")
  assert.equal(state.first, "SY02")
})
