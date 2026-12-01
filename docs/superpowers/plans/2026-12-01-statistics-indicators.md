# SyriaData statistics indicators implementation plan

> **For agentic workers:** Use `superpowers:executing-plans` for direct execution in the Sol session, or `superpowers:subagent-driven-development` if the maintainer chooses delegated execution. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal** — Publish four bilingual indicators with reproducible figures, source-aware charts, downloads and citations, alongside the existing governorate map.

**Architecture** — Build the routes from checked-in snapshots. A small indicator catalog supplies metadata and source series. A pure selection function produces the same rows for the chart, table, CSV and citation. Next.js exports a static page for each slug, and the browser restores the source and year from the share URL.

**Tech stack** — Node.js 24, npm, Next.js App Router, React, TypeScript, SVG, Tailwind and the existing Node test runner.

**Spec** — [Approved indicator design](../specs/2026-12-01-statistics-indicators-design.md).

## Global constraints

- Default to Arabic RTL and offer equivalent English LTR with the shared language provider.
- Preserve GitHub Pages static export, trailing slashes, the preview base path, existing public downloads and the separate submission service.
- Display national demographic observations through 2026. Compare published values only for shared years. Keep source definitions, releases, projection labels and full-precision values with the data.
- For LandScan, serve the existing 14-governorate JSON aggregate. The global archive and raster are external reproduction inputs. Local development, CI, export and browser code must use only the already-derived map assets.

## Review focus

1. Missing, negative and zero values must survive import and charting correctly. See tasks 1–3.
2. A share link opened directly, reloaded, or revisited with Back must restore the same source and year under either base path. See tasks 2, 3 and 5.
3. UN projections and IDB status must follow the selected release in the legend, readout, table, CSV and citation. See tasks 2–3.
4. Catalog refreshes can remove a guide entry. The indicator must still link to the publisher. See task 4.
5. Visitors opening a legacy anchor or downloading governorate data must reach the intended content. Verify the aggregate independently of access to the original raster. See tasks 4–5.

## Task 1. Capture the historical inflation series

**Files and interface** — Create `scripts/import-wdi-inflation.mjs`, `public/data/syria-inflation-wdi-2026-11-11.json` and `tests/inflation.test.mjs`. Update `README.md` with the publisher, definition, reuse terms and reproduction command. The importer accepts a local WDI JSON response and output path. It writes source metadata and an ascending `observations: {year: number, value: number}[]` array.

- [ ] Add failing Node tests for the pinned snapshot and for import of a local WDI response fixture containing a null, a zero and a negative. Example assertions: `assert.equal(rows.length, 60)`, `assert.deepEqual(rows.at(-1), {year: 2019, value: 13.417565322857})`; for the synthetic input assert the null year is absent and both numeric values are preserved. Include a mixed-country or wrong-indicator fixture that must fail before writing output.
- [ ] Run `node --test tests/inflation.test.mjs` and confirm the missing importer or snapshot accounts for the failure.
- [ ] Transform the pinned API response for country SYR, source 2 and indicator FP.CPI.TOTL.ZG. Check the response date, pagination completeness, unique years, valid numbers and record identity. Record IMF IFS attribution via WDI, CC BY 4.0, publisher and methodology URLs, retrieval date, release date, units and identifier. The planning copy is at `/tmp/syriadata-wdi-syr-inflation-planning.json` if still available. The approved design links the exact API request. If the upstream release has changed, verify and document the new vintage before naming the snapshot.
- [ ] Run the importer twice on the same input with the same retrieval date, compare outputs byte for byte, and rerun the tests. Confirm continuous coverage from 1960 through 2019 for the pinned release. Keep import separate from `prebuild`. Commit the verified data slice.

## Task 2. Define indicators and resolve source selections

**Files and interface** — Create `src/data/indicators.ts` for the four definitions and snapshot adapters, `src/lib/indicator-view.ts` for pure selection, and `tests/indicator-view.test.mjs`. Reuse the comparison semantics tested in `tests/population.test.mjs` and preserve existing callers of `src/lib/population.ts`. Put lightweight shared types alongside the selection function so its unit tests can use in-memory series.

- [ ] Define source IDs `un`, `idb` and `wdi`; reserve `compare` for a multiseries view. Each series has a release, publisher, method, license or reuse terms, original URL, unit, optional guide key, and observations with year, numeric value and publication status. Each indicator has slug, topic, bilingual title and definition, and eligible series.
- [ ] Write selection tests for `resolveView(indicator, requestedSource, requestedYear)`, returning `{source, series, rows, year}`. Each row contains its year and a value/status cell per visible series, in series order. Use two sparse series with shared years 2022 and 2024. Assert `assert.deepEqual(view.rows.map(row => row.year), [2022, 2024])` for compare, and `assert.equal(view.year, 2022)` when 2023 is requested. Include a one-source indicator, empty intersection, malformed year and unknown source.
- [ ] Run `node --test tests/indicator-view.test.mjs` and confirm the selection tests fail before implementing the function.
- [ ] Implement selection and the adapters. Read WPP fields `population`, `total_fertility_births_per_woman`, and `life_expectancy_at_birth_years`. Use the November 2026 IDB snapshot for national population. Apply the 2026 display cutoff without truncating the files. Preserve WPP’s status per record. Verify whether IDB publishes a Syria-specific boundary and record its evidence. If unresolved, label the series as estimates and projections with an unspecified transition. Empty comparisons return no rows and a null year. Other defaults are comparison for population, the sole source elsewhere, and the latest visible year. Resolve valid unavailable years to the nearest, earlier on a tie.
- [ ] Run `npm test`. Confirm the existing 2026 population checks still yield 26,472,497 and 21,215,255, and verify WPP switches to medium projection in 2024 across all three indicators. Commit the catalog and selection logic.

## Task 3. Publish accessible, shareable detail pages

**Files and interface** — Create `src/app/stats/[slug]/page.tsx` for static params and per-indicator metadata, `src/app/stats/[slug]/indicator-detail.tsx` for interaction, and `src/lib/indicator-export.ts` with `csvForView(indicator, view): string` and `citationForYear(indicator, view, language, shareUrl): string`. Add export assertions to `tests/indicator-view.test.mjs`. The detail component receives a catalog slug and uses the existing language provider. Use the existing statistics SVG, range control and table as the starting point.

- [ ] Write failing tests for the CSV and citation. On a compare view, parse the CSV and assert it contains both source IDs, both full-precision 2026 values, their statuses and releases. Switch to UN and assert IDB rows disappear. Test a fractional WPP value to guard against exporting display rounding. In Arabic and English assert the citation has the selected year, value, unit, status, release, publisher URL and share URL for each displayed source.
- [ ] Implement the four static paths using `generateStaticParams` and per-page canonical metadata. Use the runtime URL only after hydration. The URL contract is `?source=un&year=2024` (also `idb`, `compare`, or `wdi` as applicable). Preserve the current path and preview prefix, handle browser navigation, and avoid filling browser history with every slider movement.
- [ ] Render the selected view as a chart and accessible table with the same rows. Display annual gaps as breaks, scale the axis across negative values and zero, mark projections in text and style, and keep years chronological. A single-source indicator displays a source label. Provide a bilingual empty-state message when no years overlap. Format values for the active locale and state rounding near the chart. Implement CSV, copy citation and share controls with localized feedback and a selectable text fallback if clipboard access fails.
- [ ] Run `npm test` and `npm run build`. Open the four detail routes by direct URL. On population switch sources at 2024, copy the citation, download CSV, reload the share link and use browser Back after following a link. On inflation inspect a year with a negative value. Verify chart, labels, table, exported values and URL agree. Commit the detail pages.

## Task 4. Connect the index, guide and existing map

**Files and interface** — Update `src/app/stats/page.tsx`, `src/app/stats/statistics.tsx`, `src/app/guide/guide.tsx` and `AGENTS.md`. Reuse `src/components/governorate-map.tsx`. Put the small mapping of guide publisher URLs to anchor IDs and indicator slugs in `src/data/indicator-guide-links.ts` so guide cards can link to routes without importing observation data.

- [ ] Check the current guide links and record the absence of the new destinations. Add assertions for the verified WPP and World Bank URLs and for an absent catalog match falling back to the original publisher URL.
- [ ] Group four index entries by demographics and economy. Display units and actual coverage. Put the labeled population comparison link at `#population-history`; retain the map at `#governorates`. Update the population-only index metadata. A headline number includes its year, source and status. Label WDI’s most recent observation as 2019.
- [ ] Give the matching WPP and World Bank guide entries stable anchors and add sibling links to the relevant indicators. The existing entire guide card is a publisher link. Restructure its markup so each destination has a separate focusable link. Where a guide entry is absent, use the direct source URL on the detail page. Preserve guide filtering, publisher navigation and submissions.
- [ ] Update the map designation in `AGENTS.md` to distinguish the published aggregate from the pending WorldPop comparison. Keep the existing download path and reproduction documentation. Run `npm test`, visit both index anchors and the guide links in both directions, check keyboard focus order and confirm 14 governorates in the downloaded JSON. Commit the navigation changes.

## Task 5. Verify the two static export configurations

- [ ] With Node.js 24 run `npm ci`, `npm run lint`, `npm test` and `npm run build`. Serve `out/` with `python3 -m http.server 8000 --directory out`. Verify direct visits to the homepage, guide, stats index and each of the four detail pages. Fetch the aggregate from the served site and compare bytes with `public/data/syria-governorate-population-landscan2025.json`. Inspect the exported assets and network requests for accidental LandScan archive or raster inclusion.
- [ ] Repeat the build with `NEXT_PUBLIC_BASE_PATH=/syriadata-preview npm run build`. Mount the resulting `out/` at `/syriadata-preview/` on a local static server. Open the routes and a shared population source/year from a new tab, check fonts and static assets, select a governorate, then fetch the aggregate under the prefix.
- [ ] Exercise Arabic RTL and English LTR at desktop and mobile widths. Check keyboard navigation, chart controls, source selection, table headers, clipboard success/fallback, guide filters, citation content, and status announcements. Compare the selected year’s CSV row against the visible readout. Confirm the UN transition, negative inflation and the 2019 endpoint.
- [ ] Send OPTIONS preflights to the existing Vercel `/api/submit` for the main and legacy guide origins using requested method POST and header content-type. Check allowed origin, method and headers against the active cutover stage in README. Verify the guide uses the configured local form or legacy fallback. Record the results, any pre-existing service issue, and local export checks in the implementation handoff.
