import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import test from "node:test"
import { commonPopulationYears } from "../src/lib/population.ts"

const readData = name => JSON.parse(readFileSync(new URL(`../public/data/${name}.json`, import.meta.url)))

test("comparison uses only dates reported by both series, without filling gaps", () => {
  assert.deepEqual(
    commonPopulationYears(
      [{ year: 1950, population: 3 }, { year: 1952, population: 4 }, { year: 1953, population: 5 }],
      [{ year: 1953, population: 6 }, { year: 1951, population: 5 }, { year: 1952, population: 5 }]
    ),
    [{ year: 1952, un: 4, idb: 5 }, { year: 1953, un: 5, idb: 6 }]
  )
})

test("the published comparison has distinct figures from the two source releases", () => {
  const un = readData("syria-demographics-wpp2024")
  const idb = readData("syria-population-idb2026")
  const years = commonPopulationYears(un.observations, idb.observations)
  assert.equal(years.length, 77)
  assert.deepEqual(years.at(-1), { year: 2026, un: 26472497, idb: 21215255 })
  assert.equal(un.observations.find(row => row.year === 2024).status, "medium_projection")
})

test("the draft map has 14 unique OCHA governorates and reports complete estimates or unavailable", () => {
  const { governorates, raster, total } = JSON.parse(readFileSync(new URL("../src/data/drafts/syria-governorates.json", import.meta.url)))
  assert.deepEqual(governorates.map(row => row.code).sort(), Array.from({ length: 14 }, (_, i) => `SY${String(i + 1).padStart(2, "0")}`))
  assert.ok(governorates.every(row => row.name.ar && row.name.en && row.path.startsWith("M")))
  if (raster) {
    assert.ok(governorates.every(row => Number.isFinite(row.population) && row.population > 0))
    assert.equal(total, governorates.reduce((sum, row) => sum + row.population, 0))
  } else {
    assert.equal(total, null)
    assert.ok(governorates.every(row => row.population === null))
  }
})
