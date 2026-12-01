# SyriaData’s first demographic and economic indicator collection

Approved by the maintainer on 1 December 2026.

## What readers should be able to do

A reader looking up a statistic about Syria should be able to find a trend in Arabic, understand what the figure measures, switch between comparable sources, and cite the exact release they used. English provides the same experience. The guide remains the place to discover open sources about Syria. Its publisher entries are starting points for locating individual datasets and checking their provenance.

The maintainer selected a first release covering both demographics and the economy and approved the indicators, routes, defaults, and publication rules below.

## Approaches considered

| First release | Benefit | Tradeoff |
|---|---|---|
| Demographics and economy together, selected | Readers can explore both topics from launch. Using counts, rates, and a series with older coverage tests whether the design can accommodate future indicators. | Requires sourcing and verifying one economic series. |
| Demographics first | Four measures already exist in the UN snapshot. | Leaves economic coverage and its different units and update schedules for later. |
| Population comparison first | Concentrates the release on source selection and reuse. | Adds little breadth to the existing statistics page. |

## Launch collection

| Indicator | Unit and meaning | Launch source |
|---|---|---|
| عدد السكان · Population | People on 1 July, national total | UN World Population Prospects 2024 and U.S. Census Bureau International Database, November 2026 |
| معدل الخصوبة الكلي · Total fertility rate | Births per woman under the age-specific fertility rates of the period | UN WPP 2024, field TFR |
| العمر المتوقع عند الولادة · Life expectancy at birth | Years a newborn would live under the mortality rates of the period | UN WPP 2024, field LEx |
| تضخم أسعار المستهلك · Consumer price inflation | Annual percentage change in the cost of a consumer basket | IMF International Financial Statistics via World Bank World Development Indicators, series FP.CPI.TOTL.ZG |

Use the checked-in national population and demographic releases. Their existing public JSON downloads retain their original scope. Display the national demographic series through 2026 for launch. UN entries through 2023 are estimates and 2024–2026 are medium projections. The local IDB file extends to 2100. Use the publisher’s Syria-specific status information when available and describe any unresolved estimate/projection boundary in the legend and citation. The launch view ends at 2026 for both sources.

For inflation, the WDI Syria page gives a 1960–2019 range and attributes the series to IMF IFS under CC BY 4.0. The importer must confirm the first and last non-null observations and any intervening gaps from the Syria records. Show the last published year next to the value in the directory and chart. Store retrieval date, release/update identifier where supplied, exact indicator and country codes, source link, license, and reproduction instructions with the local snapshot. Use the WDI series as the only launch inflation series. Cite IMF and the World Bank in one attribution. [Syria indicator](https://data.worldbank.org/indicator/FP.CPI.TOTL.ZG?locations=SY) · [Definition and license](https://databank.worldbank.org/metadataglossary/world-development-indicators/series/FP.CPI.TOTL.ZG)

The World Bank’s October 2026 Syria outlook supplies a separate recent inflation table. Consider it for a later release after verifying the CPI geography, reference period, methodology, reuse terms and estimate labels. Give each release its own identity and coverage. A gap between series stays visible. [October 2026 Syria outlook](https://documents.worldbank.org/en/publication/documents-reports/documentdetail/099546310152616257)

Planning check on 1 December 2026: the WDI API response dated 11 November 2026 contained 60 non-null annual Syria observations, one for each year from 1960 through 2019. Its final observation is 13.417565322857% in 2019. Use this as a check for this release. A later source revision needs a new recorded version and a review of the changes. [WDI API, Syria CPI inflation](https://api.worldbank.org/v2/country/SYR/indicator/FP.CPI.TOTL.ZG?source=2&format=json&per_page=100)

## Discovery and navigation

Use the existing static `/stats/` page as an index, grouped under السكان and الاقتصاد, with English equivalents. Each of the four entries names the measure, units, and available years, and links to a statically generated detail page. Each entry with a headline value identifies the year and source, including projection status where appropriate. Population defaults to comparison, so its index entry can simply say that two sources are available. Four entries need only topic headings and links.

Use stable detail URLs under `/stats/population/`, `/stats/fertility-rate/`, `/stats/life-expectancy/`, and `/stats/inflation/`. Preserve the existing `/stats/#population-history` entry point with a clearly labeled link at that anchor to the full population comparison.

The maintainer confirmed that the 2025 LandScan governorate map stays public at `/stats/#governorates`. Its download is the checked-in JSON aggregate for 14 governorates, currently 3,911 bytes. The original global archive and raster are external inputs for reproducing the aggregation. Building, deploying, and visiting the site must work without retrieving or bundling them. Keep the definition of ambient population (the average number of people present over a 24-hour period) visible alongside the map. The national midyear population indicator has a different definition and geography. Update the draft designation in AGENTS.md during implementation to reflect the LandScan release. WorldPop comparison remains pending selection and validation of a source layer.

On each indicator page, lead with its question or plain-language title, definition and unit, then present the trend and year control. Provide an accessible table, a CSV of the displayed series, a copyable citation, the original publisher link, and a share link. Link to the corresponding existing guide entry where available. From relevant guide entries, link back to the indicator pages. Match guide entries by stable publisher URL or explicit identifier, with a working publisher link if a future catalog refresh removes an entry. Use the existing shared header and language provider throughout.

## Source selection and citation

For population offer UN WPP, U.S. Census Bureau IDB, and a comparison of both. The initial comparison preserves today’s national chart behavior. Each single-source view shows published years in the launch window. Comparison uses the intersection of years with published values across selected sources. Report the visible coverage. Keep the selected year if possible when switching sources. Otherwise select the nearest available year, choosing the earlier year on a tie. Indicators with one verified series display its source as text.

Treat the selected source or comparison and year as one state used by the chart, year readout, table, CSV, citation, and share URL. A share link preserves indicator, view and year on a direct GitHub Pages visit. The table and CSV contain the visible series across available years, while the copied citation identifies the selected year, value, unit, status, publisher and release for each selected source. Include publisher URLs and the SyriaData share URL. Keep original precision in machine-readable values and document display rounding. Draw breaks for missing years, allow zero and negative rates, and distinguish projections with text and line style. Use chronological ordering in both languages.

## Publishing and acceptance

Generate the pages from versioned local data. Record source, release, method, unit, coverage, license or reuse terms, and attribution for each series. Use the publisher’s upstream identity to avoid listing a mirror as a second independent estimate. Next additions should require an indicator definition, a verified source snapshot and its metadata. Source-specific imports can vary. The builder chooses the component boundaries, accessible chart implementation, CSV generation details, and visual styling within the existing design system.

- A direct visit to every detail URL, including a shared population source and year, works in the static export and under the existing preview base path. Old entry points, the guide and submission flow still work.
- Visit `/stats/#governorates` in Arabic and English, select a governorate, and verify that the existing download returns the documented LandScan estimates for all 14 governorates from both the production and preview exports.
- In Arabic RTL and English LTR, a keyboard user can choose a population source, inspect a year, read the equivalent data table, download the series, and copy a citation. Check labels, accessible names, feedback and mobile layouts in both languages.
- Validate the snapshots against publisher records, including selected known values and the WPP transition in 2024. Exercise missing years, negative and zero inflation, an invalid share parameter, a single-source indicator, and the published-year intersection.
- Run the repository release checks with Node.js 24 and npm, verify the exported routes and submission preflights. No change to submission origins or service is required.

The release is ready when a reader can share one source-specific statistic, another reader can reproduce it from the named release, and the same interaction works for both demographics and the economy.
