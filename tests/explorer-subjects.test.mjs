import assert from "node:assert/strict"
import test from "node:test"
import { subjectDomains, filterExplorerItems, readExplorerLocation } from "../src/data/explorer-subjects.ts"

test("CSA prices include the inflation indicator and WFP views", () => {
  assert.deepEqual(subjectDomains.map(subject => subject.id), ["1", "2", "3", "4", "5"])
  const items = [{ slug: "inflation" }, { slug: "cost-of-living" }, { slug: "governorates" }]
  assert.deepEqual(filterExplorerItems(items, "205").map(item => item.slug), ["inflation", "cost-of-living"])
  assert.deepEqual(filterExplorerItems(items, "507"), [items[2]])
})

test("legacy Explorer and Statistics URLs still select their content", () => {
  assert.equal(readExplorerLocation(new URLSearchParams("view=retail&q=rice&topic=104"), "").mode, "tool")
  assert.equal(readExplorerLocation(new URLSearchParams(), "#governorates").target, "governorates")
  assert.equal(readExplorerLocation(new URLSearchParams("topic=bogus"), "").subject, null)
})
