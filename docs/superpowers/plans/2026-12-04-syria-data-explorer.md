# SyriaData Explorer Implementation Plan

**Goal** Make the homepage an Arabic-first explorer for Syria’s cost of living and data transcribed from publisher PDFs.

**Architecture** Use one statically exported React workspace at `/` and `/stats/cost-of-living/`. A typed data model combines the existing WFP basket snapshots with verified numbers from the bulletins. The charts, sortable tables, CSV downloads, and source archive share those records. The existing guide and statistics routes remain accessible.

**Stack** Next.js static export, React, TypeScript, Tailwind, native SVG, and Node tests. Reuse the language provider, number and period formatters, and gap-aware series logic.

## 1. Ground the data

- [x] Add failing tests in `tests/explorer.test.mjs` for the January 2026 national value of 23,785, July Quneitra value of 24,926.88, the June 2025 national value of 20,020 and absent historical governorate rows, and July retail values of 131 for 1 kg of rice and 1,543 for 25 kg of gas.
- [x] Record the 13 labeled months in issue 139 Chart 4 plus June 2025 from issue 138 and the current-month national columns of both page 8 annexes in `src/data/wfp-bulletin-extracts.json`. Keep the original June and July basket snapshots and use their dedicated governorate and national releases for those dates. Preserve page, table, issue, reporting period, currency, physical unit, and PDF checksum in derived records. Verify the chart’s first and last labels against the PDF image.
- [x] Add `src/lib/cost-explorer.ts` with `readExplorerState(params)`, `explorerQuery(state)`, `basketRows`, `retailRows`, `basketComparison(period)`, and `explorerCsv(rows)`. Test malformed links, redundant comparison choices, ordering, missing periods, and CSV metadata. Add a reproducible update checklist to `docs/cost-of-living.md`.

## 2. Build the explorer

- [x] Add `src/components/explorer/` for the shell, chart, data panels, and bilingual copy. Provide a trend chart with a reporting-month control, two optional governorate series, latest comparable changes, and a sortable rankings table. Missing values use a dash with an accessible label. Render gaps in series instead of drawing across them.
- [x] Give retail prices a searchable, sortable table, food and non-food filters, and an item price comparison with the published monitoring unit. Avoid cross-item total comparisons where units differ. Download the visible basket or retail rows as a CSV with their source references.
- [x] Add a PDF archive view with direct page links and table-specific CSV exports. Retain the Quneitra correction and link to WFP redistribution terms. Share the active view and selection through validated URL parameters.
- [x] Mount the explorer on both entry points. Keep the guide, statistics, and CPI links discoverable. Keep copy and controls equivalent in both languages.

## 3. Verify and deliver

- [x] Run lint, the full Node test suite, type check, and the static build. Serve the export and check both entry routes, filters, charts, language direction, table and download behavior, and mobile layouts.
- [x] Review the diff for source accuracy, accessibility, static routing, and preserved navigation. Record the verified coverage and release state for handoff.

Verified with 21 Node tests, ESLint, TypeScript, the static export, the production guide preflight, and local desktop and narrow-screen browser checks. The browser downloaded a filtered CSV with one rice observation linked to the original PDF page.
