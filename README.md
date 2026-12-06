# SyriaData

تتوزّع البيانات عن سوريا على مواقع ومؤسسات كثيرة، وقد تختفي صفحاتها أو تتوقف روابط تنزيلها عن العمل. يجمع «بيانات سوريا» هذه المصادر في بوابة واحدة بالعربية مع ترجمة إنجليزية مكافئة. في تصميم المنصة، يبقى دليل البيانات مستقلاً لروابط الناشرين والنسخ المؤرّخة من الملفات عندما يسمح حجمها وشروط إعادة استخدامها. ويجمع مستكشف البيانات المؤشرات والخرائط والرسوم والجداول والمقارنات وفق تصنيف الأمم المتحدة للأنشطة الإحصائية (CSA 2.1)، مع إحالة كل قيمة إلى مصدرها. [دليل البيانات](https://syriadata.net/guide/) · [مستكشف البيانات](https://syriadata.net/)

Data about Syria is scattered across institutions and websites. Pages can disappear and download links can break. SyriaData brings these sources together in one gateway, in Arabic with equivalent English translations. The platform design keeps the Data Guide independent for publisher links and dated copies where file size and reuse terms allow. It brings indicators, maps, charts, tables and comparisons into the Data Explorer under the UN Classification of Statistical Activities (CSA 2.1), with a source for each value. [Data Guide](https://syriadata.net/guide/) · [Data Explorer](https://syriadata.net/)

The [platform design](docs/superpowers/specs/2026-12-05-discovery-and-release-archive-design.md) integrates Statistics into the explorer while keeping existing `/stats/` links and the independent `/guide/` route. The submission service runs on Vercel from a separate repository. [Submission service](https://github.com/syriadata/syriadata-guide-submit-api)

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

The public Guide filters use reviewed resource types, subjects, evidence profiles and access methods from `src/data/guide-classifications.json`. Key reviewed records by the catalog URL so optional link corrections and classifications survive an approved Sheets refresh. Apply tags to verified offerings, record the supporting links, and preserve the original publisher and release identities. The Guide keeps existing submission fields and searches legacy labels. [Taxonomy and source audit](docs/guide-taxonomy-audit-2026-12-06.md)

The default build uses the tracked public snapshot in `src/data/guide-sources.json`. To refresh it from the approved `Sources` tab, supply `GOOGLE_SHEET_ID`, `GOOGLE_SERVICE_ACCOUNT_EMAIL` and `GOOGLE_PRIVATE_KEY` as environment variables or through a local `.env` file, then run `npm run prebuild`. Use a read-only Sheets service account for the build wherever possible. The refresh applies the curated source additions and corrections in `src/data/directory-updates.json`. The submission API continues writing new suggestions to the `Submissions` tab.

## Data archive

Ask Codex to archive a specific publisher URL or release using the [data archive workflow](docs/data-archive.md). It covers PDFs, CSV and Excel files, small shapefile and raster packages, original API responses, and source pages where redistribution is permitted. Preserve exact dated copies under `public/archive/` with provenance and a checksum. The first example is the [World Bank Syria inflation response captured on 1 December 2026](public/archive/world-bank/wdi-syria-cpi-inflation/2026-12-01/response.json).

## Statistics data

Use codes from [UN CSA 2.1](https://unstats.un.org/unsd/classifications/Family/Detail/2101) for the explorer’s five subject domains and their subtopics. Document the definition, unit, geographic and time coverage, methodology and release for each series. The full timeline shows each source’s coverage, including periods reported by one publisher. Compare compatible figures across matching reporting periods. Show gaps in coverage and label estimates and projections.

- The explorer groups national indicators by topic. The publisher selector offers individual series, common years and the full timeline where comparable estimates are available. See the [source review, coverage and reproduction steps](docs/indicator-sources.md).
- The demographic charts include the UN and Census releases through 2100 where published. UN medium projections begin in 2024. The Census release’s years after 2026 are projections. [UN WPP](https://population.un.org/wpp/) · [IDB release notes](https://www.census.gov/programs-surveys/international-programs/data/tools/international-data-base/idb-release-notes/2026.html)
- Consumer price inflation is the annual percentage change in the cost of a consumer basket, published by the World Bank’s World Development Indicators from IMF International Financial Statistics. The 11 November 2026 WDI snapshot has 60 Syria values from 1960 through 2019. [Indicator](https://data.worldbank.org/indicator/FP.CPI.TOTL.ZG?locations=SY) · [Metadata and CC BY 4.0](https://databank.worldbank.org/metadataglossary/world-development-indicators/series/FP.CPI.TOTL.ZG)
- The cost-of-living page shows WFP’s monthly Minimum Expenditure Basket for a household of five, with a governorate comparison and a separate annual inflation chart. [Sources and transcription notes](docs/cost-of-living.md)
- The governorate map lets readers switch between ORNL LandScan Mosaic ambient estimates and WorldPop resident population estimates for 2025. Both use the same OCHA administrative boundaries. See the [sources, coverage checks and reproduction steps](docs/governorate-map.md).

Reproduce the normalized inflation series using the original response and its capture date. The API's update date is recorded in the output. Review future captures as new releases before updating the displayed series.

```sh
node scripts/import-wdi-inflation.mjs public/archive/world-bank/wdi-syria-cpi-inflation/2026-12-01/response.json /tmp/syriadata-wdi-inflation-reproduced.json 2026-12-01
cmp /tmp/syriadata-wdi-inflation-reproduced.json public/data/syria-inflation-wdi-2026-11-11.json
```

## Production cutover

1. Deploy the submission service first so it accepts both `https://guide.syriadata.net` and `https://syriadata.net`. Test the new origin’s preflight. Until Vercel serves the new origin, the consolidated guide links to the submission form on the old guide.
2. Configure the three Google Sheets secrets in the main repository if the published catalog should refresh on each deploy. Publish the main repository with GitHub Pages and verify `/guide/` and `/stats/` directly.
3. After the new origin passes preflight, set the `GUIDE_SUBMISSIONS_ON_MAIN` Actions variable to `true` in the main repository and rerun its Pages build. Once the new guide serves the form, run **Publish the legacy guide redirect** manually in the old guide repository. Keep its custom domain and DNS in place while the redirect is needed.
