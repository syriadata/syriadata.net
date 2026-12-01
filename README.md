# SyriaData

تتوزّع البيانات عن سوريا على مواقع ومؤسسات كثيرة، وقد تختفي صفحاتها أو تتوقف روابط تنزيلها عن العمل. يهدف «بيانات سوريا» إلى إتاحة الوصول إلى كل البيانات المتوفرة عن سوريا من بوابة واحدة، بالعربية مع ترجمة إنجليزية مكافئة. ينظّم دليل البيانات المصادر ضمن تصنيفات موحّدة ويتجنّب تكرارها، وتتيح صفحات الإحصاءات استكشاف المؤشرات ومقارنة القيم المتوافقة مع الرجوع إلى مصادرها. ويسعى المشروع إلى حفظ نسخ مؤرّخة من البيانات المفتوحة وملفات PDF وصفحات المصادر متى كان حجمها مناسباً وشروط إعادة استخدامها تسمح بذلك. [دليل البيانات](https://syriadata.net/guide/) · [الإحصاءات](https://syriadata.net/stats/)

Data about Syria is scattered across institutions and websites. Pages can disappear and download links can break. SyriaData aims to make all available data about Syria discoverable through one organized gateway, in Arabic with equivalent English translations. The guide uses consistent categories and consolidates duplicate entries. The statistics pages let researchers explore indicators, compare compatible figures, and trace each value to its source. The project aims to preserve dated copies of open datasets, PDFs, and source pages where their size and reuse terms allow. [Data guide](https://syriadata.net/guide/) · [Statistics](https://syriadata.net/stats/)

This repository contains the homepage, guide and statistics site. The submission service runs on Vercel from a separate repository. [Submission service](https://github.com/syriadata/syriadata-guide-submit-api)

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

Use the existing bilingual topic and format categories when listing a source. Add a category only when it represents a distinct concept. Link to the original publisher and group mirrors or alternate download links with the original entry. Keep distinct datasets and release versions identifiable so a researcher can cite the exact source.

The default build uses the tracked public snapshot in `src/data/guide-sources.json`. To refresh it from the approved `Sources` tab, supply `GOOGLE_SHEET_ID`, `GOOGLE_SERVICE_ACCOUNT_EMAIL` and `GOOGLE_PRIVATE_KEY` as environment variables or through a local `.env` file, then run `npm run prebuild`. Use a read-only Sheets service account for the build wherever possible. The refresh applies the curated source additions and corrections in `src/data/directory-updates.json`. The submission API continues writing new suggestions to the `Submissions` tab.

## Source preservation

- Preserve dated snapshots of open downloads, PDFs and source pages where the applicable terms permit archiving and redistribution. Record the publisher, original URL, release version or page date when available, capture date, and license or reuse terms. Identify the archived copy by date so researchers can cite it even after the original link breaks.
- Keep snapshot sizes suitable for the repository and static site. For large inputs, record the upstream download and release. Where practical, publish a verified Syria-specific extract or aggregate with its method and coverage. The LandScan map uses a small JSON aggregate for Syria’s 14 governorates. The roughly 30 GB global archive is an upstream input used to reproduce it. [LandScan source and reproduction steps](docs/governorate-map.md)

## Statistics data

Document the definition, unit, geographic and time coverage, methodology and release for each series. The full timeline shows each source’s coverage, including periods reported by one publisher. Compare compatible figures across matching reporting periods. Show gaps in coverage and label estimates and projections.

- The national comparison uses the common years in the UN WPP 2024 series and the U.S. Census Bureau IDB November 2026 release. Both are midyear populations. The chart marks the UN medium projections beginning in 2024. The source fields and download URLs are recorded in the JSON under `public/data/`. Reproduce the second series with `python3 scripts/import-census-population.py idbzip.zip public/data/syria-population-idb2026.json`. [UN WPP](https://population.un.org/wpp/) · [IDB release notes](https://www.census.gov/programs-surveys/international-programs/data/tools/international-data-base/idb-release-notes/2026.html)
- Fertility (births per woman) and life expectancy at birth (years) use the UN WPP 2024 fields `TFR` and `LEx`. Figures through 2023 are estimates. The chart uses the medium projection for 2024–2026. [WPP methodology](https://population.un.org/wpp/assets/Files/WPP2024_Methodology.pdf) · [CC BY 3.0 IGO](https://creativecommons.org/licenses/by/3.0/igo/)
- Consumer price inflation is the annual percentage change in the cost of a consumer basket, published by the World Bank’s World Development Indicators from IMF International Financial Statistics. The 11 November 2026 WDI snapshot has 60 Syria values from 1960 through 2019. [Indicator](https://data.worldbank.org/indicator/FP.CPI.TOTL.ZG?locations=SY) · [Metadata and CC BY 4.0](https://databank.worldbank.org/metadataglossary/world-development-indicators/series/FP.CPI.TOTL.ZG)
- The cost-of-living page shows WFP’s monthly Minimum Expenditure Basket for a household of five, with a governorate comparison and a separate annual inflation chart. [Sources and transcription notes](docs/cost-of-living.md)
- The governorate map uses modelled 2025 ambient population from ORNL LandScan Mosaic and OCHA administrative boundaries. See the [source, coverage checks and reproduction steps](docs/governorate-map.md).

To reproduce the inflation snapshot, save the [Syria WDI API response](https://api.worldbank.org/v2/country/SYR/indicator/FP.CPI.TOTL.ZG?source=2&format=json&per_page=100) as `wdi-syria-inflation.json` and run the importer with its retrieval date. The API's update date is recorded in the output. Use a new filename and review the observations when the API returns a new release.

```sh
node scripts/import-wdi-inflation.mjs wdi-syria-inflation.json public/data/syria-inflation-wdi-2026-11-11.json 2026-12-01
```

## Production cutover

1. Deploy the submission service first so it accepts both `https://guide.syriadata.net` and `https://syriadata.net`. Test the new origin’s preflight. Until Vercel serves the new origin, the consolidated guide links to the submission form on the old guide.
2. Configure the three Google Sheets secrets in the main repository if the published catalog should refresh on each deploy. Publish the main repository with GitHub Pages and verify `/guide/` and `/stats/` directly.
3. After the new origin passes preflight, set the `GUIDE_SUBMISSIONS_ON_MAIN` Actions variable to `true` in the main repository and rerun its Pages build. Once the new guide serves the form, run **Publish the legacy guide redirect** manually in the old guide repository. Keep its custom domain and DNS in place while the redirect is needed.
