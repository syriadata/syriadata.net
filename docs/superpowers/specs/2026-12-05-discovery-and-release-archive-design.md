# SyriaData discovery and release archive

Draft for maintainer review. The maintainer chose to deliver broader discovery and a working archive with comparison in the same release, using one explorer and a shared, stable subject classification. The classification standard, URLs and defaults below are proposed.

## What readers should be able to do

Find publicly accessible data and publications about Syria in one bilingual catalog. Follow a result from a publisher to the specific publication or dataset and its dated releases. Open the original, retrieve a preserved copy when available, and cite the release used. Where SyriaData has verified compatible observations, compare them and download the values shown.

Start from the same search and subjects whether looking for an indicator, a map, a dataset or a report. SyriaData attributes figures to their publishers and shows each measure's definition, measurement type, coverage and release. Give relevant publications a place in the catalog even when their measures cannot be compared. Keep published differences and corrections visible.

## Approaches considered

| First release | Benefit | Tradeoff |
|---|---|---|
| Discovery first | Makes publications across several topics findable quickly. | Readers would wait for per-release archives and comparison. |
| WFP archive first | Completes the find, cite and compare workflow for an established source. | Discovery across other topics would follow later. |
| Both together in one explorer, selected | Readers use one search and one set of topics for published figures and original materials. | Requires a common result index and a reviewed mapping from the current categories, with release comparison limited to one collection initially. |

## One explorer and stable links

Use `/` as the single entry point in the main navigation. Its default view is a browsable catalog of indicators, datasets, reports, maps and source portals, with one search and shared subject filters. Offer result type as an optional filter in the same explorer. Indicator results open existing charts and comparisons. Dataset and report results open their release history or the publisher document, with a publisher link visible. Link related indicators and datasets both ways so readers can move between a value and its evidence. Put the existing cost-of-living tools under their subject with links from the matching indicator and WFP release records.

Keep `/guide/` and `/stats/` as directly accessible starting views of the same explorer, initially scoped to directory materials and indicators with the governorate map respectively. Preserve existing indicator and cost-of-living detail routes, homepage share queries, and statistics anchors for the current topic sections, population history and governorate map. On `/`, a recognized legacy `view` opens that tool and its original selection, even if a catalog parameter is also present. The catalog uses `query` for text search. Legacy retail links keep their `q` value. Moving back to catalog browse clears the active tool selection from the new URL and lets browser Back restore it. Keep the existing directory format filter among secondary filters. Keep the submission action reachable from the explorer and preserve its API payload. Reuse shared style, language, chart and export components.

Search both languages for display titles, descriptions, publisher names, release labels and curated aliases. Ignore Latin case and Arabic diacritics and tatweel. Keep subject and type selections in the link and let browser navigation and language changes restore them. Search and filters apply to the same results, including the checked-in catalog and any approved Sheets refresh.

## Standard subject classification

Pin the United Nations Classification of Statistical Activities, version 2.1, as the subject reference. Show five top-level subject choices with bilingual labels in the explorer. Under each, use applicable published CSA codes and show subtopics with results for the selected subject. Store codes centrally so topic labels, search aliases and filters are shared by the directory and indicators. [UN classification registry](https://unstats.un.org/unsd/classifications/Family/Detail/2101) · [Structure and explanatory notes](https://unstats.un.org/unsd/classifications/CSA2/CSA21/Documents/CSA_Version_2.1-Rev-E.pdf#page=9)

| CSA domain | Public label | Examples |
|---|---|---|
| 1 | السكان والمجتمع · Population and society | Population (101), migration and displacement (102), education (104), health (105). |
| 2 | الاقتصاد · Economy | Agriculture (20301), energy (20302), external trade (204), prices and inflation (205). |
| 3 | البيئة · Environment | Environmental conditions (301), water and other natural resources (302), disasters (304). |
| 4 | الحوكمة · Governance | Participation (402), justice (404), safety and security (408). |
| 5 | مواضيع مشتركة · Cross-cutting topics | Poverty (505), climate change (506), food security and nutrition (511). |

Map existing indicators and catalog records using their actual subjects and document the mapping. Use one primary code where a subject applies and allow reviewed secondary codes when a publication covers more than one topic. Show one search result per record even if it matches several codes. Keep previously used names and synonyms searchable. Store a record's subject, result type, file format and archive availability as distinct fields. General portals and reference infrastructure such as standalone administrative boundaries stay discoverable by search and result type. Record a relevant CSA reference code such as 608 for standalone geospatial reference material where useful, without adding a top-level subject. Review ambiguous mappings editorially.

Add releases and new datasets to existing codes, including published subtopics that have their first result. Keep the five choices stable as records arrive. Resolve existing guide and submission labels through a reviewed mapping. If a later approved Sheets row introduces an unmapped topic, keep it in unrestricted search with its original terms indexed and assign a CSA subject after review. Only recognized CSA codes appear as subject filters.

## First collection

Index the WFP Syria Monthly Market Price Bulletin, UN World Population Prospects 2024, the U.S. Census Bureau International Database release used on the site, the WDI CPI series below, the UNESCO UIS Syria SDG 4 profile and the IOM DTM Population Mobility and Baseline Assessment with Round 20. Use the existing WFP, UN and Census snapshots for their records. Verify the education report edition and publisher link during intake. The education and mobility records link out to the specific publisher documents. [UNESCO Syria profile](https://download.uis.unesco.org/SDG4/SDG4-Profile-Syrian%20Arab%20Republic.pdf#page=3) · [IOM Round 20](https://dtm.iom.int/reports/syrian-arab-republic-population-mobility-and-baseline-assessment-round-20-01-30-september)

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

The first release is ready when a reader can find an indicator and its dataset from the same subject and search, find UNESCO or IOM material with Arabic and English queries, and reach the WFP archive from an economy/price search. Verify source links, both WFP issues, the comparison's 12 shared months and the CSV rows. Verify that adding a new release under an existing CSA code leaves navigation intact and that multi-coded records appear once. Check that the dated WDI response is downloadable from the static export with the source host blocked, matches the recorded digest, and reproduces the normalized series. Verify language, direction, labels, keyboard navigation and empty states. Test direct visits to old and new routes and anchors, homepage share queries, guide submissions, and Node.js 24 lint, test and build. The implementation plan may choose component boundaries and catalog storage within these constraints.
