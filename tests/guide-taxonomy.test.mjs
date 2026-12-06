import assert from "node:assert/strict"
import test from "node:test"
import catalog from "../src/data/guide-sources.json" with { type: "json" }
import { guideClassification, matchesGuideFilters, guideSourceGroups } from "../src/lib/guide-taxonomy.ts"

test("the curated taxonomy covers every current publisher URL", () => {
  for (const source of catalog) assert.ok(guideClassification(source.url), source.url)
})

test("evidence flags can find mixed publishers and access is independent", () => {
  const filters = { evidence: ["quantitative", "qualitative"], resource: ["datasets"], access: [], subject: [] }
  assert.equal(matchesGuideFilters("https://syria.iom.int/data-and-resources", filters), true)
  assert.equal(matchesGuideFilters("https://data.worldbank.org/country/syrian-arab-republic", filters), false)
  assert.equal(matchesGuideFilters("https://acleddata.com/middle-east/", { ...filters, access: ["registration"] }), true)
})

test("unreviewed additions remain visible until a reviewed filter is applied", () => {
  const url = "https://publisher.example/new"
  const all = { evidence: [], resource: [], access: [], subject: [] }
  assert.equal(matchesGuideFilters(url, all), true)
  assert.equal(matchesGuideFilters(url, { ...all, resource: ["datasets"] }), false)
})

test("WorldPop has one card and retains the two original resource URLs", () => {
  const groups = guideSourceGroups(catalog)
  assert.equal(groups.length, 36)
  const worldPop = groups.find(group => group.members.length === 2)
  assert.deepEqual(worldPop.members.map(source => source.url), [
    "https://hub.worldpop.org/geodata/summary?id=50074",
    "https://hub.worldpop.org/geodata/summary?id=50545",
  ])
  assert.equal(guideSourceGroups([worldPop.members[1]])[0].members.length, 1)
})

test("the verified IOM replacement keeps its classification and release lookup after refresh", async () => {
  const { guideCatalogUrl } = await import("../src/lib/guide-taxonomy.ts")
  const { datasetsForSource } = await import("../src/data/guide-datasets.ts")
  const replacement = "https://dtm.iom.int/syrian-arab-republic/"
  assert.ok(guideClassification(replacement)?.resource.includes("datasets"))
  assert.equal(datasetsForSource(guideCatalogUrl(replacement))[0]?.releases[0].id, "round-20")
  assert.equal(guideSourceGroups([{ url: replacement }, { url: guideCatalogUrl(replacement) }]).length, 1)
})
