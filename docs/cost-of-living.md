# Cost of living in Syria

The page publishes the Minimum Expenditure Basket for a household of five. The basket estimates the monthly cost of essentials such as food, utilities and other goods and services. WFP’s Syria VAM team publishes the series and credits the Damascus Cash Working Group.

The initial snapshot in `src/data/syria-cost-of-living-wfp.json` records the national estimates from page 4 and the 14 governorate observations from Figure 1 of each bulletin. Use the national figure published by WFP. It is not the mean of the governorate entries. The month is the reporting month. Both issues use the new Syrian pound denomination. Each snapshot stores the issue, page URL and SHA-256 of the referenced PDF. [June 2026, issue 138](https://reliefweb.int/attachments/698c5c0b-f121-45ec-8e57-d1d1f12e1c1f/WFP%20Syria%20Price%20Bulletin%202026_June.pdf#page=4) · [July 2026, issue 139](https://docs.wfp.org/api/documents/WFP-0000175819/download/#page=4)

The July narrative uses 25,133.50 for Quneitra, the June figure. The July governorate table gives 24,926.88. The snapshot uses the table for each governorate and each month. The figure's change column remains in the source bulletin.

SyriaData transcribes the cited numeric observations. The PDF links point to the source copies. WFP’s general website terms restrict redistribution of its materials. Record any release-specific terms before archiving the bulletins publicly. [WFP terms of use](https://cdn.wfp.org/legal/terms/)

The historical consumer price inflation chart shows annual percentage change from the World Bank’s World Development Indicators. The basket measures the absolute price in a given reporting month. [WDI series](https://data.worldbank.org/indicator/FP.CPI.TOTL.ZG?locations=SY)

## Explorer extracts

The explorer uses 14 national basket observations from June 2025 through July 2026. Chart 4 in issues 138 and 139 prints the monthly amounts in new Syrian pounds. For overlaps, the display uses the later chart, with each issue's national estimate supplying its own June or July 2026 value. The archive exposes each issue's full Chart 4 independently. Governorate observations cover June and July 2026 and come from Figure 1. Changes use the previous calendar month's displayed observations only when the geography, measure, currency and monitoring unit match. The source bulletins may report different percentages because their calculations use greater precision or revised values.

The 56 retail observations come from each issue's Annexes 1 and 2, page 8. The extract uses the reported month's national column. The monitoring quantity travels with each observation. The website does not calculate the household basket by summing those prices. Retail percentage changes use the displayed integer prices, so they may differ from WFP's percentages. [Issue 138, page 8](https://reliefweb.int/attachments/698c5c0b-f121-45ec-8e57-d1d1f12e1c1f/WFP%20Syria%20Price%20Bulletin%202026_June.pdf#page=8) · [Issue 139, page 8](https://docs.wfp.org/api/documents/WFP-0000175819/download/#page=8)

### Add a bulletin

1. Download the publisher's PDF privately and record its SHA-256 with `shasum -a 256`. Keep the reporting month distinct from the publication date.
2. Verify the printed national value, governorate codes and currency on page 4 against the render. Record the issue, page link and checksum in `src/data/syria-cost-of-living-wfp.json`. Document discrepancies between prose and tables.
3. Check the printed Chart 4 labels and page 8 current-month national columns. Record them in `src/data/wfp-bulletin-extracts.json` by issue and stable item ID. Confirm each monitoring unit before appending a release. If a unit or table layout changes, record the change before including that release in cross-month comparisons.
4. Run `npm test` and review/export the new month in both languages. Every CSV observation carries the issue, page, figure or annex, original PDF link, publisher and checksum.
