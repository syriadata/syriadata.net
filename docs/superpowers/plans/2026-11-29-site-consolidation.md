# SyriaData consolidation and statistics

The main Next.js project serves the homepage, the bilingual guide at `/guide/`, and the governorate map and national comparison at `/stats/`. The Vercel submission service accepts both production origins during the cutover. The old Pages deployment can serve a static redirect after the new guide is live.

- Share the site layout, language setting, UI components, branding and Tailwind styles. Export route directories with trailing slashes so direct links work on GitHub Pages.
- Preserve the Google Sheets catalog and submission flow. Use a checked-in public snapshot for credential-free builds and keep refresh credentials available only to the build process.
- Join the ORNL LandScan Mosaic Syria v2 population counts to the 14 OCHA ADM1 governorates by raster pixel centre. Publish simplified shapes and attributed totals keyed by P-code. Keep estimates unavailable until the exact raster or publisher-computed totals are verified.
- Compare national 1 July population on the intersection of published years from UN WPP and U.S. Census Bureau IDB. Preserve publisher revisions and projection status in the UI and export.
- Update supported framework and component dependencies, run data checks and lint, build the static export, and test routes, Arabic and English, filter controls, charts and the submission preflight.
