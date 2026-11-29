# Governorate population map draft

The map component and boundary data are under `src/components/drafts/` and `src/data/drafts/`. They stay outside the public statistics routes and downloadable assets until the counts are verified.

- [ ] Obtain the 2025 **LandScan Mosaic Syria v2** population-count GeoTIFF. Verify the layer, reference year, and redistribution terms against the ORNL documentation. [ORNL LandScan](https://landscan.ornl.gov/)
- [ ] Aggregate cells by their centres against the 14 full-resolution OCHA ADM1 boundaries. Check coverage, nodata, unassigned population and the sum of the governorate estimates. [OCHA COD-AB](https://data.humdata.org/dataset/cod-ab-syr)
- [ ] After verification, add the bilingual map and attributed aggregate download to `/stats/`. Add the WorldPop source choice once its layer has been selected and validated.

```sh
uv run --with shapely --with rasterio python scripts/build-governorates.py \
  syr_admin_boundaries.geojson.zip src/data/drafts/syria-governorates.json \
  --raster /path/to/verified-population-count.tif
npm test
```

The command without the raster generates the boundary preview with unavailable population values.
