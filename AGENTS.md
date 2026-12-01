# SyriaData

- This is the main Next.js repository. Use `/` for the homepage, `/guide/` for the data directory, and `/stats/` for published statistics. Keep the Vercel submission service in its separate repository.
- Write public content in Arabic first, with equivalent English translations. Default to Arabic and RTL. Use the shared language provider and verify English and LTR, including labels, errors, accessible names and chart controls.
- Reuse shared components, typography and styles. Preserve the static GitHub Pages export and direct navigation to each route.
- Keep approved catalog additions bilingual and record publisher links. The checked-in catalog supports local builds. Google Sheets credentials belong in the build environment.
- Record statistical sources, release versions, definitions and methods. Label projections and compare published values only for shared years. Keep unverified features out of public routes and assets. The [governorate map](docs/governorate-map.md) publishes the verified LandScan aggregate for 14 governorates. The WorldPop comparison remains a draft.
- Use Node.js 24 and npm. Before release, run `npm run lint`, `npm test` and `npm run build`. Check the exported routes, Arabic and English views, and submission preflights. Follow the [cutover order](README.md#production-cutover) when changing domains or submission origins.
