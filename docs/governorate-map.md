# Governorate population map

The map on `/stats/` uses the ambient layer of Oak Ridge National Laboratory’s **LandScan Mosaic 2025: Global Dynamic Population, Version 1.0**, released on 7 August 2026 for reference year 2025. It models the average number of people present over a 24-hour period. The source is the ambient GeoTIFF inside the supplied global archive, with 3-arc-second WGS 84 cells and values in people per cell. The earlier draft specified the separate Syria v2 product. This map uses the global release and carries its DOI and license. [ORNL dataset record](https://impact.ornl.gov/en/datasets/landscan-mosaic-2025-global-dynamic-populationlandscan-mosaic-pop/) · [ORNL methodology](https://doi.org/10.1038/s41598-025-28125-z) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)

The aggregation uses the full-resolution OCHA Syria COD-AB v02 ADM1 polygons. Each cell is assigned to the governorate containing its centre. The map uses simplified outlines for display. The download reports whole-person estimates rounded by governorate, then adds the rounded estimates for the total. [OCHA Syria boundaries](https://data.humdata.org/dataset/cod-ab-syr) · [CC BY 3.0 IGO](https://creativecommons.org/licenses/by/3.0/igo/)

## Coverage checks

- The 14 ADM1 polygons have no area overlap and their union equals OCHA’s ADM0 boundary. The ADM1 cell assignments reproduce the total from an independent ADM0 mask.
- Of the 26,759,218 cell centres within ADM0, 26,758,935 have valid values and 283 are marked as no data. These are 280 cells in Lattakia and three in Tartous. Valid zero counts are included in the coverage check. No in-country cells were left unassigned.
- Within the rectangular read window, 14,190,334.435787 modelled people fall in cells outside the OCHA national mask. Those cells are excluded and the figure includes areas in neighbouring countries. The in-boundary unrounded total is 25,178,766.584103. The sum of the 14 rounded estimates is **25,178,769**.

## WorldPop 2025

The map also offers the Syria WorldPop Global2 **R2025A v1** constrained 3-arc-second GeoTIFF. It estimates resident population on 1 January 2025, allocating people to modelled settlement areas. The publisher labels the product an alpha release, gives 1 September 2025 as the production date, and licenses the downloaded GeoTIFF under CC BY 4.0 in its embedded copyright tag. Each source uses a different population concept. The map presents their estimates independently for the same reference year and uses the same fixed colour scale. [Syria file record](https://hub.worldpop.org/geodata/summary?id=75631) · [Release methodology](https://data.worldpop.org/repo/prj/Global_2015_2030/R2025A/doc/Global2_Release_Statement_R2025A_v1.pdf) · [DOI](https://doi.org/10.5258/SOTON/WP00839)

With the same OCHA polygons and the native WorldPop grid, 2,900,758 in-boundary cells had values and 23,858,462 carried no data. The latter count includes 60,522 cell centres beyond the raster extent. The settlement-constrained source and the OCHA mask together determine coverage. No missing cells are filled. Counts for cells outside the OCHA mask in the aggregation window sum to 684,489.347171 and are excluded. The independent ADM0 mask returned 24,486,373.174683 people and matched the sum of all 14 ADM1 estimates before rounding. The rounded governorate estimates sum to **24,486,374**. This aggregate describes the WorldPop values within the OCHA boundary and is not the publisher's national total.

The aggregate JSON files record source files, SHA-256 digests, licences, and coverage checks. The WorldPop GeoTIFF stays upstream.

## Reproduce the site data

Download the [full-resolution OCHA GeoJSON archive](https://data.humdata.org/dataset/356a63e9-90aa-4b9c-a938-58ef24469c00/resource/ab4b6f19-3854-4b2b-8f5c-b5dc474a4c0c/download/syr_admin_boundaries.geojson.zip). Place it alongside the original LandScan download or provide absolute paths. The script reads only the needed raster tiles for aggregation and streams the ambient member to calculate its digest.

```sh
uv run --with shapely==2.2.0 --with rasterio==1.5.2 python scripts/build-governorates.py \
  syr_admin_boundaries.geojson.zip src/data/syria-governorate-paths.json \
  --landscan landscan-mosaic_global-2025-assets.zip \
  --population-output public/data/syria-governorate-population-landscan2025.json
npm test
```

Download the [WorldPop Syria 2025 GeoTIFF](https://data.worldpop.org/GIS/Population/Global_2015_2030/R2025A/2025/SYR/v1/100m/constrained/syr_pop_2025_CN_100m_R2025A_v1.tif) and reuse the same OCHA archive.

```sh
uv run --with shapely==2.2.0 --with rasterio==1.5.2 python scripts/build-governorates.py \
  syr_admin_boundaries.geojson.zip /tmp/syriadata-governorate-paths.json \
  --worldpop syr_pop_2025_CN_100m_R2025A_v1.tif \
  --population-output public/data/syria-governorate-population-worldpop2025.json
cmp /tmp/syriadata-governorate-paths.json src/data/syria-governorate-paths.json
```

## Preview

Use `NEXT_PUBLIC_BASE_PATH=/syriadata-preview npm run build` for the separate GitHub Pages project preview of the `development` branch. Publish the contents of `out/` with `.nojekyll` and omit the production `CNAME` file from the preview deployment.
