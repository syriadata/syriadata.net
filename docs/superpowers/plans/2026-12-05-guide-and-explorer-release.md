# SyriaData Guide and Explorer Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make dated source files findable in the independent Guide and combine Statistics with the Explorer under UN CSA 2.1.

**Architecture:** Keep `/guide/` as a directory and render release records with static Next.js pages. Use a single Explorer at `/` for interactive data, with `/stats/` as a compatibility entry. Link the two experiences by stable dataset slugs and release anchors.

**Tech Stack:** Next.js static export, React, TypeScript, local JSON, Node.js 24 and npm.

**Spec:** [Discovery and release archive design](../specs/2026-12-05-discovery-and-release-archive-design.md)

## Global Constraints

- Default to Arabic and RTL, with equivalent English and LTR. Use a period as the decimal separator in Arabic numbers.
- Preserve existing indicator and cost-of-living detail URLs, homepage share queries, and statistics anchors for the current topic sections, population history and governorate map.
- Keep the guide's existing topic and format filters, submission action, API payload and approved Sheets refresh with its checked-in fallback.
- Use the five subject domains of UN CSA 2.1 for the Explorer. Place new data under existing codes. Keep the Guide's existing intake labels.
- Keep source links and authorized exact copies in the Guide. Keep charts, tables and comparisons in the Explorer. Preserve full source coverage, gaps, projection status and measurement definitions.
- Use existing dependencies. Keep external downloads out of the build. Follow the [archive workflow](../../data-archive.md) for source captures on request.

## Review Focus

- A local file under a GitHub Pages base path opens with the correct URL while the publisher link remains external. Task 1.
- An approved source appears after a Sheets refresh without an optional release record, and Arabic aliases find new records without bypassing the Guide's format filter. Task 2.
- Old bookmarked Explorer filters and Statistics fragments still open their intended content. Task 3.
- A new indicator classified under an existing CSA code leaves navigation intact and appears once, including when it has a secondary code. Task 3.
- A currency or unit mismatch never produces a revision delta. An issue without a matching month retains its published value and provenance. Task 4.

---

### Task 1: Make the World Bank capture downloadable from the Guide

**Files:** Create `src/data/guide-datasets.ts`, `src/app/guide/datasets/[slug]/page.tsx`, `src/app/guide/datasets/[slug]/release-list.tsx`, and `tests/guide-datasets.test.mjs`. Modify `src/app/guide/guide.tsx` and `src/data/indicator-guide-links.ts`.

**Interfaces:** `GuideDataset` has `slug`, `guideSourceUrl`, bilingual `title` and `description`, `publisherUrl` and `releases`. A `GuideRelease` has `id`, a bilingual `label`, `sourceUrl`, optional `coverage`, and file links with bilingual labels, `href` and `kind: "original" | "extract"`. Record source date, capture date and provenance link when known. Export `getGuideDataset(slug: string): GuideDataset | undefined`, `guideDatasetsForSource(url: string): GuideDataset[]`, and `guideDatasetHref(slug: string, releaseId?: string): string` from the same file.

- [ ] Add a test called “the WDI release resolves to its exact dated capture” with these assertions.

  ```js
  const slug = "wdi-syria-cpi-inflation"
  const dataset = getGuideDataset(slug)
  assert.equal(guideDatasetHref(slug, "2026-11-11"), "/guide/datasets/wdi-syria-cpi-inflation/#release-2026-11-11")
  assert.equal(guideDatasetsForSource("https://data.worldbank.org/country/syrian-arab-republic/")[0].slug, slug)
  assert.equal(dataset.releases[0].files[0].kind, "original")
  assert.equal(dataset.releases[0].files[0].href, "/archive/world-bank/wdi-syria-cpi-inflation/2026-12-01/response.json")
  ```

- [ ] Run `node --test tests/guide-datasets.test.mjs`. Confirm it fails because the archive registry does not exist yet.
- [ ] Add the WDI record using the archived `metadata.json` for the capture date, attribution and provenance link. Use `2026-11-11` as the release ID and preserve the original publisher page and API URL.
- [ ] Generate the detail route with `generateStaticParams()` and `dynamicParams = false`. Use the shared language provider in the release list. Apply `publicAssetPath()` to static downloads and maintain the original external URL. Use anchor IDs `release-<id>`.
- [ ] Add the release-history link to the current World Bank card. Pass the indicator slug through the existing `indicatorSourceLink` calls so only the inflation indicator points to this WDI release. Preserve current fallbacks for other WDI indicators.
- [ ] Run the focused test and `npm run build` with `NEXT_PUBLIC_BASE_PATH=/syriadata-preview`. On the served export, verify the release page, its downloaded file and the publisher link in Arabic and English. Compare the downloaded SHA-256 with the metadata. Confirm the direct file works with the original host unavailable.
- [ ] Commit this task as `Link the dated World Bank capture from the Data Guide`.

### Task 2: Add plain Guide search and release records across topics

**Files:** Extend `src/data/guide-datasets.ts`, `src/app/guide/guide.tsx`, `src/app/guide/datasets/[slug]/release-list.tsx`, `src/data/directory-updates.json`, `src/data/guide-sources.json` and `tests/guide-datasets.test.mjs`. Add `src/lib/guide-search.ts` for bilingual matching. Reuse WFP rows and the CSV exporter in `src/lib/cost-explorer.ts`.

**Interfaces:** `guideMatchesQuery(source: { title: BilingualText; description: BilingualText }, datasets: GuideDataset[], query: string): boolean`, where `BilingualText = { ar: string; en: string }`. Compose it with the Guide's existing format and topic predicates. WFP release anchors are `release-138` and `release-139`.

- [ ] Add a test “guide search includes bilingual release names and tolerates missing release records.”

  ```js
  const source = { title: { ar: "التعليم", en: "Education" }, description: { ar: "", en: "" } }
  assert.equal(guideMatchesQuery(source, [], "التَّعْلِيم"), true)
  assert.equal(guideMatchesQuery(source, [], "EDUCATION"), true)
  assert.equal(guideMatchesQuery(source, [], "inflation"), false)
  const datasets = [getGuideDataset("iom-dtm-syria-mobility-baseline")]
  assert.equal(guideMatchesQuery(source, datasets, "Round 20"), true)
  ```

- [ ] Run the focused Guide tests. Confirm the new search test fails before the search helper and IOM record exist.
- [ ] Add Guide records for `wfp-syria-market-bulletins`, `un-wpp`, `us-census-idb`, `unesco-uis-syria-sdg4` and `iom-dtm-syria-mobility-baseline`. Use the source and edition links from the spec and source docs. Verify the UNESCO publication before setting its release metadata. Put new publisher entries in the curated updates and checked-in fallback. Match existing cards by reviewed publisher URL so each retains one entry.
- [ ] On the WFP release page, provide the original PDF links for each issue and the four existing extract categories per issue where they have rows. Reuse the per-issue filtering and `explorerCsv` from the current source panel. The files are downloads and the release list carries source pages, coverage and terms. Link the existing sources view to this record.
- [ ] Add the search field and combine term matching with topic and format filters. Index both languages for source and dataset metadata, releases and curated aliases. Ignore Arabic diacritics and tatweel, and fold Latin case. Keep normal Guide entries searchable even when they have no release record. Keep the approved Sheets refresh and submission path working.
- [ ] Run the Guide tests. In the export, verify a plain publisher entry, a UNESCO search with the PDF format selected, both IOM language queries, the dated WDI file and a WFP CSV. Check that the release pages offer documents and downloads and that their links to interactive views open in the Explorer.
- [ ] Commit this task as `Add bilingual Guide search and release records`.

### Task 3: Merge Statistics into the Explorer using CSA subjects

**Files:** Create `src/data/explorer-subjects.ts`, `src/lib/explorer-location.ts` and `tests/explorer-subjects.test.mjs`. Modify `src/components/site-header.tsx`, `src/components/explorer/explorer.tsx`, `src/components/explorer/indicator-panel.tsx`, `src/app/page.tsx`, `src/app/stats/page.tsx` and `src/app/stats/statistics.tsx`.

**Interfaces:** Export `subjectDomains` with stable IDs `1` through `5` and the spec's bilingual labels. `explorerSubjectCodes(slug: string): readonly string[]` returns the primary CSA code followed by any secondary codes. `filterExplorerItems<T extends { slug: string }>(items: readonly T[], code: string | null): T[]` filters by a defined domain or subtopic and returns each result once. `readExplorerLocation(params: URLSearchParams, hash: string): { mode: "browse" | "tool"; subject: string | null; target: string | null }` handles navigation. The existing `readExplorerState` still parses tool selections.

- [ ] Add tests “price results include inflation and cost of living once” and “old links retain their content.” Include these assertions.

  ```js
  assert.deepEqual(subjectDomains.map(d => d.id), ["1", "2", "3", "4", "5"])
  assert.deepEqual(explorerSubjectCodes("inflation"), ["205"])
  assert.deepEqual(filterExplorerItems([{ slug: "inflation" }, { slug: "cost-of-living" }], "205")
    .map(item => item.slug), ["inflation", "cost-of-living"])
  assert.equal(filterExplorerItems([{ slug: "governorates" }], "101").length, 1)
  const old = new URLSearchParams("view=retail&q=rice&topic=104")
  assert.equal(readExplorerLocation(old, "").mode, "tool")
  assert.equal(readExplorerState(old).q, "rice")
  assert.equal(readExplorerLocation(new URLSearchParams(), "#governorates").target, "governorates")
  assert.equal(readExplorerLocation(new URLSearchParams("topic=bogus"), "").subject, null)
  ```

- [ ] Run the focused Explorer tests. Confirm the new assertions fail until the mapping and route reader are implemented.
- [ ] Map population and fertility to `101`, health and mortality to `105`, inflation and WFP prices to `205`, electricity access to `20302`, and basic drinking-water access to `505` as a household living-conditions indicator. Assign the governorate map to `101` with secondary code `507`. Preserve the legacy topic IDs as compatibility inputs only.
- [ ] Reuse the Statistics cards as the Explorer's browse view and the existing indicator and tool components for detail. Show the five domain filters and recognized subtopics with data. Use `topic` for the shareable CSA filter. Default `/` and `/stats/` to browse. Preserve legacy `view` precedence and use the existing history handling for Back and Forward. Retain the cost-of-living detail route's default basket view. Resolve `#demographics`, `#services`, `#economy`, `#population-history` and `#governorates` to their corresponding browse content on direct navigation.
- [ ] Reduce the main navigation to Data Explorer and Data Guide with their equivalent Arabic labels. Keep compatibility routes and direct indicator URLs. Use one Explorer route state without removing existing share parameters for source, period, governorate or commodity.
- [ ] Run the focused Explorer tests and the existing indicator, basket and retail tests. In both languages, verify a direct visit to an indicator, the old Statistics anchors, a shared retail URL, subject selection and Back/Forward. Verify that every mapped item appears under its subject and that adding data under an existing code does not add a navigation item.
- [ ] Commit this task as `Unify Statistics and Explorer under UN CSA 2.1 subjects`.

### Task 4: Add the WFP issue comparison in the Explorer

**Files:** Modify `src/lib/cost-explorer.ts`, `src/lib/explorer-location.ts`, `src/components/explorer/explorer.tsx`, `src/components/explorer/copy.ts` and `tests/explorer.test.mjs`. Add `src/components/explorer/bulletin-comparison.tsx`.

**Interfaces:** Export `compareBulletinHistory(rows: readonly ExplorerRow[], leftIssue: number, rightIssue: number): BulletinComparisonRow[]` and `bulletinComparisonCsv(rows: readonly BulletinComparisonRow[]): string`. Each comparison row has a reporting `period`, original `left` and `right` rows or `null`, and `delta` in the matching published unit or `null`. Expose the comparison at `/stats/cost-of-living/?view=bulletin-comparison` and link to it from the WFP Guide record and cost-of-living tools.

- [ ] Add tests “issues 138 and 139 share 12 compatible months” and “different currencies or units suppress the delta.”

  ```js
  const rows = compareBulletinHistory(nationalHistory, 138, 139)
  const shared = rows.filter(row => row.delta !== null)
  assert.deepEqual([shared.length, shared.at(0).period, shared.at(-1).period], [12, "2025-07", "2026-06"])
  assert.ok(shared.every(row => row.delta === 0))
  assert.deepEqual(rows.filter(row => !row.left || !row.right).map(row => row.period), ["2025-06", "2026-07"])
  const pair = [shared[0].left, { ...shared[0].right, currency: "other_syp" }]
  assert.equal(compareBulletinHistory(pair, 138, 139)[0].delta, null)
  assert.match(bulletinComparisonCsv(rows), /https:\/\//)
  ```

- [ ] Run `node --test tests/explorer.test.mjs`. Confirm failure on the missing comparison functions.
- [ ] Use only the national basket history from Chart 4. Retain both source rows per matched reporting month. Compute right minus left only when geography, measure, household size and currency match. Preserve the union of months and keep originals for incompatible values. Export dates, values, units, issue numbers, pages, original URLs and checksums from both sides with the existing CSV escaping.
- [ ] Render the accessible bilingual table with explicit missing and incompatible states, both source issue links, a CSV download, a copyable release citation and a share link. Put links to the Guide issue in each relevant view. Preserve existing trend and governorate comparisons.
- [ ] Run the focused tests and `npm run lint`, `npm test` and `npm run build` in Node.js 24. Serve `out/` and check the two navigation entries, release direct links, chart controls, keyboard navigation, empty states and language direction. Verify that the WFP comparison URL reopens the table and that the downloaded CSV has the same 14 reporting months. Verify existing submission preflights from the two production origins if release verification is authorized. Follow the README cutover steps when applicable.
- [ ] Commit this task as `Compare dated WFP bulletins in the Data Explorer`.

Recurring captures can reuse the documented on-request workflow once the maintainer selects the sources and cadence.
