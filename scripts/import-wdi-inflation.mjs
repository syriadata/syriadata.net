import { readFileSync, writeFileSync } from "node:fs"
import { pathToFileURL } from "node:url"

const indicator = "FP.CPI.TOTL.ZG"
const country = "SYR"
const datePattern = /^\d{4}-\d{2}-\d{2}$/

export function importInflation(input, output, retrieved) {
  if (!input || !output || !datePattern.test(retrieved ?? "")) {
    throw new Error("Usage: node scripts/import-wdi-inflation.mjs INPUT OUTPUT YYYY-MM-DD")
  }

  const [metadata, rows] = JSON.parse(readFileSync(input, "utf8"))
  if (!Array.isArray(rows) || metadata.page !== 1 || metadata.pages !== 1 ||
      metadata.total !== rows.length || metadata.sourceid !== "2" ||
      !datePattern.test(metadata.lastupdated ?? "")) {
    throw new Error("Expected one complete WDI response with an update date")
  }

  const years = new Set()
  const observations = []
  for (const row of rows) {
    if (row.countryiso3code !== country || row.indicator?.id !== indicator ||
        !/^\d{4}$/.test(row.date ?? "") || years.has(row.date) ||
        (row.value !== null && !Number.isFinite(row.value))) {
      throw new Error("Unexpected Syria CPI record")
    }
    years.add(row.date)
    if (row.value !== null) observations.push({ year: Number(row.date), value: row.value })
  }
  if (!observations.length) throw new Error("No numeric Syria CPI observations")
  observations.sort((first, second) => first.year - second.year)

  const snapshot = {
    country, indicator, release: metadata.lastupdated, retrieved,
    publisher: "IMF International Financial Statistics via World Bank World Development Indicators",
    unit: "annual percent change",
    sourceUrl: "https://data.worldbank.org/indicator/FP.CPI.TOTL.ZG?locations=SY",
    apiUrl: `https://api.worldbank.org/v2/country/${country}/indicator/${indicator}?source=2&format=json&per_page=100`,
    methodologyUrl: `https://databank.worldbank.org/metadataglossary/world-development-indicators/series/${indicator}`,
    license: "CC BY 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by/4.0/",
    observations,
  }
  writeFileSync(output, JSON.stringify(snapshot, null, 2) + "\n")
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  importInflation(...process.argv.slice(2))
}
