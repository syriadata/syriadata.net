import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import test from "node:test"

test("WFP snapshots retain both original monthly tables and national totals", () => {
  const source = JSON.parse(readFileSync(new URL("../src/data/syria-cost-of-living-wfp.json", import.meta.url)))
  assert.equal(source.householdSize, 5)
  assert.deepEqual(source.months.map(row => [row.period, row.issue, row.national, row.values.SY14]), [
    ["2026-06", 138, 26551, 25133.50],
    ["2026-07", 139, 26069, 24926.88],
  ])
  for (const month of source.months) {
    assert.equal(month.denomination, "new_syp")
    assert.equal(Object.keys(month.values).length, 14)
    assert.ok(Object.values(month.values).every(value => Number.isFinite(value) && value > 0))
    assert.ok(month.url.endsWith("#page=4"))
  }
})
