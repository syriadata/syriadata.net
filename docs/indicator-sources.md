# Guide sources and explorer indicators

## Published series

| Topic | Series | Publisher and coverage |
| --- | --- | --- |
| Population and health | Midyear population | UN World Population Prospects 2024 and U.S. Census IDB November 2026, 1950–2100. |
| Population and health | Fertility and life expectancy at birth | WPP, 1950–2100. IDB, 2004–2100. |
| Population and health | Infant and under-five mortality | UN IGME 2025 estimates published by UNICEF, 1955–2024 and 1953–2024 respectively. IDB, 2004–2100 for both. Both measure deaths per 1,000 live births at the same age thresholds. |
| Essential services | Electricity access | Tracking SDG 7 through World Development Indicators, 2000–2024. The indicator measures access. Service reliability requires a separate measure. |
| Essential services | At least basic drinking water | WHO/UNICEF JMP through World Development Indicators, 2000–2024. This follows the improved-source and 30-minute round-trip criteria. The coverage includes safely managed services. |
| Economy | Living costs, retail prices and inflation | WFP bulletin extracts and the existing IMF inflation series via WDI. [WFP extract notes](cost-of-living.md) |

Use the source selector for a publisher’s full series, the same-year comparison, or a full timeline with gaps. WPP values from 2024 onward use its medium projection. The IDB file has no transition flag for the years through 2026, so those values retain the mixed estimates/projections label. IDB values after its 2026 release year are labeled projections. UN IGME provides uncertainty bounds in the SDMX response. The selected year and CSV expose those bounds where available.

## Guide screening

The 35 existing catalog entries were screened by publisher and data type. The table records the data-producing sources that informed this release and the scope of the comparison work.

| Guide sources | Result |
| --- | --- |
| UN World Population Prospects, UNICEF, WHO and World Bank Indicators | WPP, UN IGME and JMP/SDG 7 supplied the national series. The World Bank and WHO child-mortality entries reference UN IGME, so the site presents one UN IGME series for an indicator. The Census Bureau’s IDB is now documented in the guide and provides the other estimates. |
| WFP, HDX and ReliefWeb | The two existing WFP bulletins supply the household basket and national retail extracts. The HDX food-price product contains observations by market and commodity, so it would answer a different question from the national bulletin table. |
| IOM and UNHCR | IOM’s September 2026 DTM baseline includes internal displacement, returnees and arrivals from abroad by governorate. UNHCR’s regional portal reports Syrian refugees by country of asylum. Each uses a different population and time basis. [IOM DTM](https://dtm.iom.int/reports/syrian-arab-republic-population-mobility-and-baseline-assessment-round-20-01-30-september) · [UNHCR](https://data.unhcr.org/en/situations/syria) |
| LandScan, WorldPop, OCHA boundaries and Syrian Zone | LandScan and the OCHA boundaries feed the published map. The guide’s WorldPop release is for 2020 and the LandScan map is for 2025, so a same-period estimate comparison needs compatible layers and geography. |
| Central Bureau of Statistics, Our World in Data, Windy and Kaggle | National releases and separately licensed, reproducible products are useful leads. Dataset and original publisher identity take priority over portal identity. |
| Other listed research, news, archive, conflict and civil society sources | The guide remains the discovery entry point for these publications. This release adds annual national indicators drawn from the series above. |

## Rebuild the snapshots

The indicator data under `public/data/` records source and release information for the explorer. Use the exact input bytes identified by the source documentation when rebuilding a snapshot. Preserve eligible small upstream files separately through the [Data Guide archive workflow](data-archive.md), and keep large upstream files outside the repository. If a publisher URL starts serving a different input, review and pin the new release before rebuilding the explorer data.

```sh
python3 scripts/import-census-population.py idbzip.zip public/data/syria-population-idb2026.json --retrieved 2026-12-05
python3 scripts/import-guide-indicators.py wpp2024.csv.gz unicef-mortality.csv wdi-electricity.json wdi-water.json public/data 2026-12-05
npm test
```

The Census columns are `POP`, `TFR`, `E0`, `IMR` and `MR0_4` from the national Syria record. The UNICEF extract keeps the Syria records for both sexes for each age-at-death measure. World Bank source IDs are `EG.ELC.ACCS.ZS` and `SH.H2O.BASW.ZS`. Review a new release’s definitions, reuse terms and overlap before updating the display. [Census variable dictionary](https://api.census.gov/data/timeseries/idb/5year/variables.html) · [UNICEF mortality methodology](https://data.unicef.org/topic/child-survival/under-five-mortality/) · [Electricity metadata](https://databank.worldbank.org/metadataglossary/sustainable-development-goals-%28sdgs%29/series/EG.ELC.ACCS.ZS) · [Water metadata](https://databank.worldbank.org/metadataglossary/world-development-indicators/series/SH.H2O.BASW.ZS)
