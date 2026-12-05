# SyriaData discovery and release archive

Draft for maintainer review. The maintainer chose to deliver broader discovery and a working archive with comparison in the same release. The content, URLs and defaults below are proposed.

## What readers should be able to do

Find publicly accessible data and publications about Syria in one bilingual catalog. Follow a result from a publisher to the specific publication or dataset and its dated releases. Open the original, retrieve a preserved copy when available, and cite the release used. Where SyriaData has verified compatible observations, compare them and download the values shown.

SyriaData reports what sources published. Show definitions, measurement type, coverage and publication details beside the figures. Give relevant reports, spreadsheets and maps a place in the catalog even when their measures cannot be compared. Preserve published differences and corrections so readers can see how the record changed.

## Approaches considered

| First release | Benefit | Tradeoff |
|---|---|---|
| Discovery first | Makes publications across several topics findable quickly. | Leaves release history and comparison as a separate task for readers. |
| WFP archive first | Completes the find, cite and compare workflow for an established source. | Adds little discovery across other topics. |
| Both together, selected | Readers get broader search and a complete example of what a release page enables. | Requires a shared catalog entry and release structure, with extraction and release comparison limited to one collection in this release. |

## Discovery across topics

Add search to the existing `/guide/`, alongside its topic and format filters. Search the Arabic and English names and descriptions, publisher names, release labels and explicitly supplied aliases. Match either language regardless of the interface language. Ignore Latin case and Arabic diacritics and tatweel. Apply the current topic and format filters to search results. Give dataset and report results a link to their release history and keep the original publisher link visible. Existing catalog entries remain searchable with their current external links. Keep the approved Sheets refresh and checked-in fallback. The build uses tracked release records without requiring Sheets credentials.

Use the existing bilingual taxonomy. Add a single Education topic if no equivalent topic exists. The first release indexes the WFP Syria Monthly Market Price Bulletin, UN World Population Prospects 2024, the U.S. Census Bureau International Database release already used on the site, the UNESCO UIS Syria SDG 4 profile, and the IOM DTM Syria Population Mobility and Baseline Assessment with Round 20. The existing guide and statistics snapshots supply records for WFP, UN and Census. Verify education report identification and the publisher's link against the selected document during intake. The education and mobility records link out to the publisher. [UNESCO Syria profile](https://download.uis.unesco.org/SDG4/SDG4-Profile-Syrian%20Arab%20Republic.pdf#page=3) · [IOM Round 20](https://dtm.iom.int/reports/syrian-arab-republic-population-mobility-and-baseline-assessment-round-20-01-30-september)

Attach records to existing guide entries using explicit IDs or reviewed canonical URLs. Present alternate downloads and mirrors under their original publication record. Keep different publications or reporting rounds individually citable. Retain the existing suggestion flow and link existing indicator pages to their corresponding dataset records where applicable.

## Release records and preservation

Use stable dataset pages under `/guide/datasets/<slug>/` and stable release anchors on those pages. Generate them in the static export. A record identifies the original publisher, bilingual title and description, topic, format, and original URL. Each release has its own identifier, reporting and geographic coverage, and original link. Record publication date and retrieval date separately, with missing dates left unset. Add methodology, units, measurement status and source location where applicable. Identify an intermediary when data is distributed by a different organization.

For each linked artifact, show whether readers can open the original, get an exact dated copy, or download a SyriaData extract. For copies and extracts record source URL, release, retrieval date, reuse terms and checksum when available. Keep a working upstream link for large files and use a compact, reproducible extract where appropriate. If the original link is later known to be unavailable, retain the release and its provenance. Record the last check and provide any permitted copy. Document the steps to add a release and the treatment of changes to an upstream file at the same URL.

Demonstrate exact-file recovery in the first release with the World Bank WDI API response for Syria's annual CPI inflation series. Add its dataset and November 2026 release to the guide. Publish the exact 15,863-byte response captured on 1 December 2026 under the indicator's CC BY 4.0 terms. Credit IMF International Financial Statistics via World Bank WDI. The retained input at `/tmp/syriadata-wdi-syr-inflation-planning.json` has SHA-256 `f542b27bad905ff45c0f884ff369d03ea9baa7484427943ea5e61b1de3afe60a`. The current importer reproduced the existing normalized snapshot byte for byte from that file. Keep the dated response distinct from the normalized download. An upstream response with a different checksum needs review and its own recorded capture. [WDI series and reuse terms](https://databank.worldbank.org/metadataglossary/world-development-indicators/series/FP.CPI.TOTL.ZG) · [Original API endpoint](https://api.worldbank.org/v2/country/SYR/indicator/FP.CPI.TOTL.ZG?source=2&format=json&per_page=100)

## WFP pilot

On the WFP dataset page, list issues 138 and 139 with their reporting month, original PDF, page references and existing per-issue CSV extracts. Reuse the data and extract/download code behind the homepage source panel. Link from that panel to the release records and from the records to the current cost-of-living explorer. Keep the WFP PDFs upstream and document the existing reuse terms. [Current extracts and notes](../../cost-of-living.md)

Offer a side-by-side comparison of the two issues' national household basket history from Chart 4. Use the reporting month, geography, measure, household size and currency denomination as the match criteria. Compare the values as printed in the same chart across issues. Treat the headline national estimate and the governorate and retail tables as separately cited extracts. Show matched months with both values and any difference, and keep months present in only one issue visible with an explicit missing value. Use 12 shared months, July 2025 through June 2026, as the initial check. All 12 values currently agree in the checked-in extracts, and June 2025 and July 2026 appear in only one issue each.

Provide a shareable link to the comparison, a downloadable CSV of the displayed rows, and a copyable release citation. Each value carries the issue, reporting month, unit, source page and denomination. The CSV keeps both issue values and the same provenance. The comparison UI can be a readable table. Keep the existing explorer for trends and geographic comparison.

## Research and delivery loop

For each addition, find the primary publication, record the release and available formats, check coverage and reuse terms, and add the approved bilingual catalog record. If published data is suitable for comparison, verify measure, period, geography, unit and method before mapping observations. Record gaps and label observations, estimates and projections according to the source. Review each new release or revised artifact before updating the comparison.

The first release is ready when a reader can find a UNESCO or IOM publication through Arabic and English search, open the exact publisher material, and separately navigate from guide search to the WFP archive, open both source issues, compare the 12 shared months and download the visible rows. Check that the release's dated World Bank response is downloadable from the static export with the source host blocked, that its digest matches the archive record, and that it reproduces the normalized series. Verify language, direction, labels, keyboard navigation, empty states and direct links from the static export. Verify that an existing guide entry stays discoverable, the existing stats and submission paths still work, and the project passes its Node.js 24 lint, test and build checks. The implementation plan may choose the component boundaries and catalog storage layout within these constraints.
