import assert from "node:assert/strict"
import test from "node:test"

const explorer = () => import("../src/lib/cost-explorer.ts")

test("basket history retains the printed national values and leaves governorate coverage sparse", async () => {
  const { basketRows, basketPeriods } = await explorer()
  assert.deepEqual([basketPeriods[0], basketPeriods.at(-1), basketPeriods.length], ["2025-06", "2026-07", 14])
  assert.equal(basketRows.find(row => row.period === "2025-06" && row.area === "national").value, 20020)
  assert.equal(basketRows.find(row => row.period === "2026-01" && row.area === "national").value, 23785)
  assert.equal(basketRows.find(row => row.period === "2026-07" && row.area === "SY14").value, 24926.88)
  assert.deepEqual(basketRows.filter(row => row.area === "SY14").map(row => row.period), ["2026-06", "2026-07"])
})

test("only adjacent matched observations contribute to governorate change", async () => {
  const { basketComparison } = await explorer()
  assert.deepEqual(basketComparison("2026-05"), [])
  assert.ok(basketComparison("2026-06").every(row => row.change === null))
  const july = basketComparison("2026-07")
  assert.equal(july.length, 14)
  assert.equal(july[0].area, "SY13")
  assert.equal(july.at(-1).area, "SY14")
  assert.equal(july.find(row => row.area === "SY05").change.toFixed(2), "4.55")
})

test("retail extracts preserve the monitoring unit, values and original annex", async () => {
  const { retailRows, retailItems } = await explorer()
  assert.equal(retailItems.length, 28)
  assert.equal(retailRows.length, 56)
  const july = retailRows.filter(row => row.period === "2026-07")
  assert.deepEqual(july.filter(row => ["rice", "gas"].includes(row.item)).map(row => [row.item, row.value, row.unit, row.issue, row.page, row.table]), [
    ["rice", 131, "1 kg", 139, 8, "Annex 1"],
    ["gas", 1543, "25 kg", 139, 8, "Annex 2"],
  ])
  assert.equal(retailRows.find(row => row.period === "2026-06" && row.item === "gas").value, 1706)
})

test("share links normalize invalid and duplicate selections without losing valid ones", async () => {
  const { readExplorerState, explorerQuery } = await explorer()
  const state = readExplorerState(new URLSearchParams("view=retail&period=2025-06&first=SY02&second=SY02&item=gas&sort=nonsense&category=non-food&q=soap"))
  assert.deepEqual(state, { view: "retail", period: "2026-07", first: "SY02", second: "", item: "gas", sort: "name", category: "non-food", q: "soap" })
  assert.deepEqual(readExplorerState(explorerQuery(state)), state)
  assert.equal(readExplorerState(new URLSearchParams("period=2025-06&first=invalid")).period, "2025-06")
  assert.equal(readExplorerState(new URLSearchParams("view=retail&sort=highest")).sort, "name")
  assert.equal(readExplorerState(new URLSearchParams("view=retail&sort=change")).sort, "change")
})

test("filtered export contains only its input rows and carries page-level provenance", async () => {
  const { explorerCsv, retailRows } = await explorer()
  const csv = explorerCsv(retailRows.filter(row => row.period === "2026-07" && row.item === "rice"))
  const [header, line, end] = csv.trim().split("\r\n")
  assert.match(header, /reporting_month,geography,measure,item,value,currency,unit,issue,page,table,source_url/)
  assert.match(line, /^2026-07,national,retail_price,rice,131,new_syp,1 kg,139,8,Annex 1,https:\/\/docs\.wfp\.org\/.*#page=8/)
  assert.equal(end, undefined)
})


test("comparison CSVs include changes and leave unavailable change cells empty", async () => {
  const { explorerCsv, basketComparison } = await explorer()
  const july = basketComparison("2026-07").find(row => row.area === "SY05")
  const june = basketComparison("2026-06").find(row => row.area === "SY05")
  const [header, later, earlier] = explorerCsv([july, june]).trimEnd().split("\r\n")
  assert.ok(header.endsWith(",calculated_month_on_month_percent"))
  assert.equal(Number(later.split(",").at(-1)).toFixed(2), "4.55")
  assert.ok(earlier.endsWith(","))
})

test("the WFP issue comparison preserves all source months and suppresses incompatible deltas", async () => {
  const { compareBulletinHistory, bulletinComparisonCsv, nationalHistory } = await import("../src/lib/cost-explorer.ts")
  const rows = compareBulletinHistory(nationalHistory, 138, 139)
  const shared = rows.filter(row => row.delta !== null)
  assert.deepEqual([shared.length, shared.at(0).period, shared.at(-1).period], [12, "2025-07", "2026-06"])
  assert.ok(shared.every(row => row.delta === 0))
  assert.deepEqual(rows.filter(row => !row.left || !row.right).map(row => row.period), ["2025-06", "2026-07"])
  const differentCurrency = [shared[0].left, { ...shared[0].right, currency: "other_syp" }]
  assert.equal(compareBulletinHistory(differentCurrency, 138, 139)[0].delta, null)
  const differentUnit = [shared[0].left, { ...shared[0].right, unit: "household of 1 / month" }]
  assert.equal(compareBulletinHistory(differentUnit, 138, 139)[0].delta, null)
  const csv = bulletinComparisonCsv(rows)
  assert.equal(csv.trimEnd().split("\n").length, 15)
  assert.match(csv, /reliefweb\.int/)
  assert.match(csv, /docs\.wfp\.org/)
})
