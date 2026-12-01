# Cost of living in Syria implementation plan

**Goal** — Publish the verified WFP household basket with a month selector and governorate comparison. Expand historical views to cover the union of published periods.

- [x] Extend the existing indicator resolver, chart, table and exports to accept annual, monthly and daily observations. Add full timelines with empty cells where a publisher has no figure. Keep shared-period comparison and existing annual share links. Test mixed precision, missing periods, disjoint series and citations.
- [x] Transcribe the national totals and 14 governorate values from Figure 1 of WFP issues 138 and 139. Record data origin, reporting month, currency denomination, release and page links. Document the July Quneitra discrepancy. Link the original bulletins.
- [x] Add a static Arabic-first economy page with the latest verified month by default, a month selector, a ranked table with bars, and the historical CPI chart. Link it from the statistics index and WFP guide entry.
- [x] Verify source figures, tests, lint, production and preview builds, and Arabic and English interactions. Check submission preflights before any release.
