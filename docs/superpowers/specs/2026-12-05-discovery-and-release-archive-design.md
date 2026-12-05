# SyriaData discovery and release archive

The maintainer chose two product areas. The Data Explorer includes the current Statistics experience and presents data by subject with charts, tables and comparisons. The Data Guide remains an independent directory of publisher links and downloadable files. The maintainer selected the United Nations CSA classification for the explorer.

## What readers should be able to do

Use the Data Guide to find a publisher, open a publication or dataset, retrieve a dated copy when available, and cite a release. Use the Data Explorer to browse published statistics by subject, make compatible comparisons and download the displayed values.

Give relevant publications a place in the guide even when their measures cannot be compared. In the explorer, attribute figures to their publishers and show each measure's definition, measurement type, coverage and release. Link from displayed figures to the underlying publication in the guide. Keep published differences and corrections visible in comparisons.

## Approaches considered

| First release | Benefit | Tradeoff |
|---|---|---|
| Discovery first | Makes publications across several topics findable quickly. | Readers would wait for per-release archives and comparison. |
| WFP archive first | Completes the find, cite and compare workflow for an established source. | Discovery across other topics would follow later. |
| Separate guide with a unified explorer, selected | Readers can browse original materials in the guide and use one explorer for all interactive statistics. | Requires stable cross-links and a reviewed mapping of the explorer's current topics to CSA. Release comparison starts with one collection. |

## Navigation and stable links

Use two entries in the main navigation, **مستكشف البيانات · Data Explorer** at `/` and **دليل البيانات · Data Guide** at `/guide/`. The explorer opens to the subject choices and a browsable list of published indicators and interactive data views. Place the existing statistics list, indicator tools, governorate population map and cost-of-living tools within the explorer. Reuse shared charts, tables, comparisons and exports. The guide opens to a searchable list of source links, dataset records and release downloads. Guide records use simple text, links and release lists, with a link to the relevant explorer view where one is available.

Keep `/stats/` as a compatibility entry into the explorer. Preserve existing indicator and cost-of-living detail URLs, homepage share queries, and statistics anchors for the current topic sections, population history and governorate map. A recognized tool `view` on an existing homepage URL restores that tool and its selection, including retail `q`. The legacy sources view remains a way to reach the guide's WFP release records. Browser Back restores the previous tool or browse state. Reuse the shared language provider and styles across both areas.

Keep the guide's existing topic and format filters, submission action, API payload and approved Sheets refresh with its checked-in fallback. Add simple guide search over Arabic and English display titles, descriptions, publisher names, release labels and curated aliases. Match either language regardless of interface language, ignoring Latin case and Arabic diacritics and tatweel. Enable sharing the explorer's subject and view selection without coupling it to guide search or legacy retail search.

## Standard subject classification

Use the United Nations Classification of Statistical Activities, version 2.1, as the explorer's subject reference. Show five top-level subject choices with bilingual labels. Under each, use applicable published CSA codes and show subtopics with results for the selected subject. Store codes centrally so explorer subject labels and filters apply consistently to all interactive views. [UN classification registry](https://unstats.un.org/unsd/classifications/Family/Detail/2101) · [Structure and explanatory notes](https://unstats.un.org/unsd/classifications/CSA2/CSA21/Documents/CSA_Version_2.1-Rev-E.pdf#page=9)

| CSA domain | Public label | Examples |
|---|---|---|
| 1 | السكان والمجتمع · Population and society | Population (101), migration and displacement (102), education (104), health (105). |
| 2 | الاقتصاد · Economy | Agriculture (20301), energy (20302), external trade (204), prices and inflation (205). |
| 3 | البيئة · Environment | Environmental conditions (301), water and other natural resources (302), disasters (304). |
| 4 | الحوكمة · Governance | Participation (402), justice (404), safety and security (408). |
| 5 | مواضيع مشتركة · Cross-cutting topics | Poverty (505), climate change (506), food security and nutrition (511). |

Map the explorer's existing indicators and views using their actual subjects and document the mapping. Use one primary code and allow reviewed secondary codes when a dataset covers more than one topic. Show one result per item even if it matches several codes. Keep previously used names and synonyms searchable in the relevant area. General portals and reference material such as standalone administrative boundaries remain guide entries. Link explorer items to stable guide IDs, with optional CSA metadata on guide records that connect to explorer data.

Add newly visualized datasets under existing CSA codes, including published subtopics that receive their first result. Keep the five choices stable as data arrives. Maintain the guide's existing intake labels and allow a guide-only record to become an explorer item after its observations, definitions, units and sources have been verified.

## First collection

Index the WFP Syria Monthly Market Price Bulletin, UN World Population Prospects 2024, the U.S. Census Bureau International Database release used on the site, the WDI CPI series below, the UNESCO UIS Syria SDG 4 profile and the IOM DTM Population Mobility and Baseline Assessment with Round 20. Use the existing WFP, UN and Census snapshots for their records. Verify the education report edition and publisher link during intake. The education and mobility records link out to the specific publisher documents. [UNESCO Syria profile](https://download.uis.unesco.org/SDG4/SDG4-Profile-Syrian%20Arab%20Republic.pdf#page=3) · [IOM Round 20](https://dtm.iom.int/reports/syrian-arab-republic-population-mobility-and-baseline-assessment-round-20-01-30-september)

Attach records to existing guide entries using explicit IDs or reviewed canonical URLs. Present alternate downloads and mirrors under their original publication record. Keep different publications or reporting rounds individually citable. Retain the existing suggestion flow and link existing indicator pages to their corresponding dataset records where applicable.

## Release records and preservation

Use stable dataset pages under `/guide/datasets/<slug>/` and stable release anchors on those pages. Generate them in the static export. A record identifies the original publisher, bilingual title and description, topic, format, and original URL. Each release has its own identifier, reporting and geographic coverage, and original link. Record publication date and retrieval date separately, with missing dates left unset. Add methodology, units, measurement status and source location where applicable. Identify an intermediary when data is distributed by a different organization.

For each linked artifact, show whether readers can open the original, get an exact dated copy, or download a SyriaData extract. For copies and extracts record source URL, release, retrieval date, reuse terms and checksum when available. Keep a working upstream link for large files and use a compact, reproducible extract where appropriate. If the original link is later known to be unavailable, retain the release and its provenance. Record the last check and provide any permitted copy. Document the steps to add a release and the treatment of changes to an upstream file at the same URL.

Demonstrate exact-file recovery in the first release with the World Bank WDI API response for Syria's annual CPI inflation series. Add its dataset and November 2026 release to the guide. Publish the exact 15,863-byte response captured on 1 December 2026 under the indicator's CC BY 4.0 terms. Credit IMF International Financial Statistics via World Bank WDI. The retained input at `/tmp/syriadata-wdi-syr-inflation-planning.json` has SHA-256 `f542b27bad905ff45c0f884ff369d03ea9baa7484427943ea5e61b1de3afe60a`. The current importer reproduced the existing normalized snapshot byte for byte from that file. Keep the dated response distinct from the normalized download. An upstream response with a different checksum needs review and its own recorded capture. [WDI series and reuse terms](https://databank.worldbank.org/metadataglossary/world-development-indicators/series/FP.CPI.TOTL.ZG) · [Original API endpoint](https://api.worldbank.org/v2/country/SYR/indicator/FP.CPI.TOTL.ZG?source=2&format=json&per_page=100)

## WFP pilot

On the WFP dataset page, list issues 138 and 139 with their reporting month, original PDF, page references and existing per-issue CSV extracts. Reuse the data and extract/download code behind the homepage source panel. Link from that panel to the release records and from the records to the current cost-of-living explorer. Keep the WFP PDFs upstream and document the existing reuse terms. [Current extracts and notes](../../cost-of-living.md)

In the explorer's cost-of-living view under Economy → Prices, offer a side-by-side comparison of the two issues' national household basket history from Chart 4. Use the reporting month, geography, measure, household size and currency denomination as the match criteria. Compare the values as printed in the same chart across issues. Treat the headline national estimate and the governorate and retail tables as separately cited extracts. Show matched months with both values and any difference, and keep months present in only one issue visible with an explicit missing value. Use 12 shared months, July 2025 through June 2026, as the initial check. All 12 values currently agree in the checked-in extracts, and June 2025 and July 2026 appear in only one issue each.

Provide a shareable link to the comparison, a downloadable CSV of the displayed rows, and a copyable release citation. Each value carries the issue, reporting month, unit, source page and denomination. The CSV keeps both issue values and the same provenance. The comparison UI can be a readable table. Keep the existing trend and geographic comparison features within the unified explorer.

## Research and delivery loop

For each addition, find the primary publication, record the release and available formats, check coverage and reuse terms, and add the approved bilingual catalog record. If published data is suitable for comparison, verify measure, period, geography, unit and method before mapping observations. Record gaps and label observations, estimates and projections according to the source. Review each new release or revised artifact before updating the comparison.

The first release is ready when the main navigation exposes the explorer and the guide. In the explorer, find inflation or the WFP cost-of-living view under Economy → Prices, use the chart and table, compare the 12 shared WFP months and download the visible values. Follow the source link to the corresponding WFP issue in the guide. Independently visit the guide, find UNESCO and IOM material through Arabic and English queries, and open WFP PDFs or download release CSVs. Check that the dated WDI response is downloadable from the guide with the source host blocked, matches the recorded digest, and reproduces the normalized series. Verify that adding data under an existing CSA code leaves navigation intact and that multi-coded records appear once. Verify language, direction, labels, keyboard navigation and empty states. Test direct visits to old and new routes and anchors, homepage share queries, guide submissions, and Node.js 24 lint, test and build. The implementation plan may choose component boundaries and catalog storage layout within these constraints.
