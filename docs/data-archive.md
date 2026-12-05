# Data Guide archive workflow

The [Data Guide](https://syriadata.net/guide/) provides original publisher links and dated downloads. The Data Explorer presents indicators and comparisons and links back to the source used. This workflow is for preserving a specific source on request, independently of any changes to the explorer. It applies to PDFs, CSV and Excel files, small geospatial downloads such as zipped shapefiles and rasters, API responses, and source pages where reuse terms permit.

## Capture a source on request

1. Identify the original publisher, the exact file or API URL, and the dataset or publication release. Confirm that the release covers the requested geography and period. Check the reuse terms for that specific material and retain a link to the evidence. When redistribution is uncertain or the file is too large for the repository and static export, retain the publisher link. Where terms permit, consider a small, reproducible Syria-specific extract for a large input.
2. Download to a temporary location. Record the capture time in UTC and the publisher's date or version separately, when available. Keep the downloaded bytes intact. Check that the response is the expected file and opens. Review the PDF or table headers and coverage. For a shapefile package, check the component files and coordinate reference system. For a raster, check the coordinate reference system, extent and no-data value. For a downloaded API response, check pagination and coverage.
3. Calculate the SHA-256 checksum and byte size. If the same bytes from the same source are already archived, reuse that copy. If the publisher changes the file, preserve the earlier capture and give the new file a distinct location, even when the source URL or release label is unchanged.
4. Put a small, eligible file and its `metadata.json` in `public/archive/<publisher>/<dataset>/<capture-date>/`. Use the capture time or a short checksum suffix to distinguish different captures on the same UTC day. Record bilingual title, publisher and upstream provider when different, source URL, release/version where known, capture date and UTC time where known, license or reuse terms and evidence, format, byte size and SHA-256. Label any transformed file as an extract and record its input, method and scope. The historical example below has a known capture date.
5. Link the file and its date from the existing guide dataset or release record when that record is available. Preserve the publisher link alongside it. Verify the archived bytes and metadata, and check that the file can be downloaded from the static export without making a request to the original host. Report the captured release and file path, or what prevented preservation.

For recurring captures, use the same source URL, checks and naming scheme. A scheduled run can compare the new checksum with the most recent archived copy and report unchanged, changed or unavailable. It retains earlier copies and records changes to the publisher's format or reuse terms for review before adding a new public copy. An archive capture and a change to the data shown in the explorer are separate decisions.

## World Bank example

The exact original JSON response for Syria's WDI consumer price inflation series, `FP.CPI.TOTL.ZG`, is preserved with its source and license metadata. The World Bank API reported an update on 11 November 2026. The capture was made on 1 December 2026. It contains 60 non-null annual values for Syria from 1960 through 2019. The source is IMF International Financial Statistics via the World Bank's World Development Indicators under CC BY 4.0. [Publisher metadata](https://databank.worldbank.org/metadataglossary/world-development-indicators/series/FP.CPI.TOTL.ZG)

- [Exact archived response](../public/archive/world-bank/wdi-syria-cpi-inflation/2026-12-01/response.json)
- [Capture metadata and SHA-256](../public/archive/world-bank/wdi-syria-cpi-inflation/2026-12-01/metadata.json)
- [Reproduce the explorer’s published series](../README.md#statistics-data)
