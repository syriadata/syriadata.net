import assert from "node:assert/strict"
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import test from "node:test"

import { importInflation } from "../scripts/import-wdi-inflation.mjs"
const snapshot = new URL("../public/data/syria-inflation-wdi-2026-11-11.json", import.meta.url)

test("the pinned WDI inflation snapshot covers 1960 through 2019", () => {
  const { observations, release } = JSON.parse(readFileSync(snapshot))
  assert.equal(release, "2026-11-11")
  assert.deepEqual(observations.map(row => row.year), Array.from({ length: 60 }, (_, i) => 1960 + i))
  assert.deepEqual(observations.at(-1), { year: 2019, value: 13.417565322857 })
})

test("the importer retains zero and negative values and rejects a different country", t => {
  const directory = mkdtempSync(join(tmpdir(), "syria-inflation-"))
  t.after(() => rmSync(directory, { recursive: true }))
  const input = join(directory, "input.json")
  const output = join(directory, "output.json")
  const rows = [null, 0, -2.5].map((value, i) => ({
    countryiso3code: "SYR", indicator: { id: "FP.CPI.TOTL.ZG" }, date: String(2003 - i), value,
  }))
  const writeInput = () => writeFileSync(input, JSON.stringify([
    { page: 1, pages: 1, total: 3, sourceid: "2", lastupdated: "2026-11-11" }, rows,
  ]))
  const run = () => importInflation(input, output, "2026-12-01")
  writeInput()
  run()
  const contents = readFileSync(output, "utf8")
  assert.deepEqual(JSON.parse(contents).observations, [{ year: 2001, value: -2.5 }, { year: 2002, value: 0 }])
  run()
  assert.equal(readFileSync(output, "utf8"), contents)
  rows[0].countryiso3code = "IRQ"
  writeInput()
  assert.throws(run, /Unexpected Syria CPI record/)
  assert.equal(readFileSync(output, "utf8"), contents)
})
