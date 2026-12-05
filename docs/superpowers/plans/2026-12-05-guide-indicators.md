# Expand the explorer from the data guide

**Goal** Add focused national indicators and source comparisons inside SyriaData’s existing explorer.

## Data and scope

- **Population and health.** Keep population, fertility and life expectancy together. Add Census Bureau fertility and life expectancy from its November 2026 IDB. Add infant and under-five mortality from UN IGME via UNICEF and from Census IDB. Use the same yearly definition and unit for each comparison. Keep the national series and published uncertainty bounds in the downloads.
- **Essential services.** Add electricity access from Tracking SDG 7 and basic drinking-water access from the WHO/UNICEF Joint Monitoring Programme via the World Bank. Access follows each publisher’s definition and does not measure electricity reliability or safely managed water.
- **Economy.** Keep existing cost-of-living and retail-price views and make the existing inflation indicator available within the Indicators view.

## Tasks

- [x] Verify and pin the source extracts. Extend the existing Census importer with the four columns. Use the UN WPP bulk CSV for its full medium series, UNICEF’s SDMX response for the Syria totals of both sexes and the World Bank API for the two services. Preserve capture dates, source URLs, licenses, indicator IDs, publication coverage, missing values and estimates or projections. Pin tests to checked values and dates.
- [x] Reuse the indicator view for the new entries. Show each source on its own, restrict comparison to common years, and offer the complete timeline with gaps. Default existing demographic charts to 2026 and child mortality to the latest shared observed year. Add uncertainty bounds to UNICEF’s selected-year detail and related CSVs.
- [x] Add grouped Indicators to `/`. Reuse the chart, table and download controls inside the explorer, preserve direct `/stats/` routes, and persist the indicator, source and year in its URL. Connect new metrics to their publishers’ guide entries.
- [x] Run lint, Node tests, the production build and Arabic/English browser checks. Record the guide screening, selected datasets and update instructions.

Verified publisher extracts against the downloaded inputs and reproduced all five checked-in snapshots. Confirmed that the revised test payload is rejected before output. The 26 tests, lint, type check and static export passed. Local browser checks covered Arabic and English, the source switcher, timeline gaps, shared selection parameters and a narrow layout. CSV contents were checked separately.
