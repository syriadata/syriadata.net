# SyriaData

SyriaData publishes Arabic-first population statistics, with English translations, and a directory of Syria-related data and research. This is the main repository for the homepage, [the guide](https://syriadata.net/guide/) and [statistics](https://syriadata.net/stats/). The [Vercel submission service](https://github.com/syriadata/syriadata-guide-submit-api) lives in its own repository.

## Develop and verify

Use Node.js 24 and npm.

```sh
npm ci
npm run dev
npm run lint
npm test
npm run build
```

The production build writes the static site to `out/`. Serve that directory with `python3 -m http.server 8000 --directory out` to test direct visits to each route.

## Guide catalog

The default build uses the tracked public snapshot in `src/data/guide-sources.json`. To refresh it from the approved `Sources` tab, supply `GOOGLE_SHEET_ID`, `GOOGLE_SERVICE_ACCOUNT_EMAIL` and `GOOGLE_PRIVATE_KEY` as environment variables or through a local `.env` file, then run `npm run prebuild`. Use a read-only Sheets service account for the build wherever possible. The refresh applies the curated source additions and corrections in `src/data/directory-updates.json`. The submission API continues writing new suggestions to the `Submissions` tab.

## Statistics data

- The national comparison uses the common years in the UN WPP 2024 series and the U.S. Census Bureau IDB November 2026 release. Both are midyear populations. The chart marks the UN medium projections beginning in 2024. The source fields and download URLs are recorded in the JSON under `public/data/`. Reproduce the second series with `python3 scripts/import-census-population.py idbzip.zip public/data/syria-population-idb2026.json`. [UN WPP](https://population.un.org/wpp/) · [IDB release notes](https://www.census.gov/programs-surveys/international-programs/data/tools/international-data-base/idb-release-notes/2026.html)
- Fertility (births per woman) and life expectancy at birth (years) use the UN WPP 2024 fields `TFR` and `LEx`. Figures through 2023 are estimates. The chart uses the medium projection for 2024–2026. [WPP methodology](https://population.un.org/wpp/assets/Files/WPP2024_Methodology.pdf) · [CC BY 3.0 IGO](https://creativecommons.org/licenses/by/3.0/igo/)
- Consumer price inflation is the annual percentage change in the cost of a consumer basket, published by the World Bank’s World Development Indicators from IMF International Financial Statistics. The 11 November 2026 WDI snapshot has 60 Syria values from 1960 through 2019. [Indicator](https://data.worldbank.org/indicator/FP.CPI.TOTL.ZG?locations=SY) · [Metadata and CC BY 4.0](https://databank.worldbank.org/metadataglossary/world-development-indicators/series/FP.CPI.TOTL.ZG)
- The governorate map uses modelled 2025 ambient population from ORNL LandScan Mosaic and OCHA administrative boundaries. See the [source, coverage checks and reproduction steps](docs/governorate-map.md).

To reproduce the inflation snapshot, save the [Syria WDI API response](https://api.worldbank.org/v2/country/SYR/indicator/FP.CPI.TOTL.ZG?source=2&format=json&per_page=100) as `wdi-syria-inflation.json` and run the importer with its retrieval date. The API's update date is recorded in the output. Use a new filename and review the observations when the API returns a new release.

```sh
node scripts/import-wdi-inflation.mjs wdi-syria-inflation.json public/data/syria-inflation-wdi-2026-11-11.json 2026-12-01
```

## Production cutover

1. Deploy the submission service first so it accepts both `https://guide.syriadata.net` and `https://syriadata.net`. Test the new origin’s preflight. Until Vercel serves the new origin, the consolidated guide links to the submission form on the old guide.
2. Configure the three Google Sheets secrets in the main repository if the published catalog should refresh on each deploy. Publish the main repository with GitHub Pages and verify `/guide/` and `/stats/` directly.
3. After the new origin passes preflight, set the `GUIDE_SUBMISSIONS_ON_MAIN` Actions variable to `true` in the main repository and rerun its Pages build. Once the new guide serves the form, run **Publish the legacy guide redirect** manually in the old guide repository. Keep its custom domain and DNS in place while the redirect is needed.
