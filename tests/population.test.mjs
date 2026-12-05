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
  assert.equal(years.length, 151)
  assert.equal(years.at(-1).year, 2100)
  assert.deepEqual(years.find(row => row.year === 2026), { year: 2026, un: 26472497, idb: 21215255 })
  assert.equal(un.observations.find(row => row.year === 2024).status, "medium_projection")
})

test("the published LandScan ambient estimates and map cover the same 14 OCHA governorates", () => {
  const { governorates, raster, coverage, total } = readData("syria-governorate-population-landscan2025")
  const paths = JSON.parse(readFileSync(new URL("../src/data/syria-governorate-paths.json", import.meta.url)))
  const codes = Array.from({ length: 14 }, (_, i) => `SY${String(i + 1).padStart(2, "0")}`)
  assert.deepEqual(governorates.map(row => row.code), codes)
  assert.deepEqual(Object.keys(paths).sort(), codes)
  assert.ok(Object.values(paths).every(path => path.startsWith("M")))
  assert.ok(governorates.every(row => row.name.ar && row.name.en && Number.isSafeInteger(row.population) && row.population > 0))
  assert.equal(raster.sourceUrl.toLowerCase(), "https://doi.org/10.48690/lsm/1mhc-aq17")
  assert.equal(raster.layer, "ambient")
  assert.equal(raster.referenceYear, 2025)
  assert.equal(coverage.unassignedPopulation, 0)
  assert.equal(coverage.noDataCells, 283)
  assert.equal(total, 25_178_769)
  assert.equal(total, governorates.reduce((sum, row) => sum + row.population, 0))
})
