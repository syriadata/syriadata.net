"""Build the governorate map from OCHA ADM1 and the ORNL Mosaic v2 count raster."""

import argparse
import hashlib
import json
from math import cos, radians
from pathlib import Path
from zipfile import ZipFile

from shapely import coverage_is_valid, coverage_simplify, union_all
from shapely.geometry import shape, mapping

BOUNDARY_URL = "https://data.humdata.org/dataset/cod-ab-syr"
RASTER_URL = "https://landscan.ornl.gov/"
CODES = [f"SY{index:02d}" for index in range(1, 15)]


def load_boundaries(archive):
    with ZipFile(archive) as zipped:
        collection = json.loads(zipped.read("syr_admin1.geojson"))
    features = sorted(collection["features"], key=lambda feature: feature["properties"]["adm1_pcode"])
    if [feature["properties"]["adm1_pcode"] for feature in features] != CODES:
        raise ValueError("Expected all fourteen unique OCHA governorate P-codes")
    geometries = [shape(feature["geometry"]) for feature in features]
    if any(geometry.is_empty or not geometry.is_valid for geometry in geometries):
        raise ValueError("OCHA governorate geometry is invalid")
    if abs(sum(geometry.area for geometry in geometries) - union_all(geometries).area) > 1e-8:
        raise ValueError("OCHA governorate polygons overlap")
    return features, geometries


def map_paths(geometries):
    # Simplify shared boundaries together. Keep the full geometry for aggregation.
    display = coverage_simplify(geometries, 0.002) if coverage_is_valid(geometries) else geometries
    west, south, east, north = union_all(geometries).bounds
    x_ratio = cos(radians((south + north) / 2))
    scale = min(758 / ((east - west) * x_ratio), 458 / (north - south))
    left = (800 - (east - west) * x_ratio * scale) / 2
    top = (500 - (north - south) * scale) / 2

    def ring_path(ring):
        points = (f"{left + (x - west) * x_ratio * scale:.1f},{top + (north - y) * scale:.1f}" for x, y in ring.coords)
        return "M" + "L".join(points) + "Z"

    def polygon_paths(geometry):
        polygons = [geometry] if geometry.geom_type == "Polygon" else geometry.geoms
        return "".join(ring_path(ring) for polygon in polygons for ring in [polygon.exterior, *polygon.interiors])

    return [polygon_paths(geometry) for geometry in display]


def count_population(geometries, raster):
    import numpy as np
    import rasterio
    from rasterio.features import rasterize
    from rasterio.warp import transform_geom

    totals = np.zeros(len(geometries) + 1, dtype="float64")
    with rasterio.open(raster) as source:
        if source.count != 1 or source.crs is None:
            raise ValueError("Expected the single-band georeferenced population-count raster")
        zones = [(transform_geom("EPSG:4326", source.crs, mapping(geometry)), index)
                 for index, geometry in enumerate(geometries, start=1)]
        for _, window in source.block_windows(1):
            values = source.read(1, window=window, masked=True)
            valid = ~np.ma.getmaskarray(values)
            if not np.isfinite(values.data[valid]).all() or (values.data[valid] < 0).any():
                raise ValueError("Raster contains invalid population counts")
            labels = rasterize(zones, out_shape=values.shape,
                               transform=source.window_transform(window), dtype="uint8")
            totals += np.bincount(labels[valid], weights=values.data[valid], minlength=len(totals))
        if np.any(totals[1:] <= 0):
            raise ValueError("At least one governorate has no population counts")
        with raster.open("rb") as file:
            digest = hashlib.file_digest(file, "sha256").hexdigest()
        return totals.tolist(), {
            "source": "Oak Ridge National Laboratory, LandScan Mosaic Syria v2, 2025",
            "sourceUrl": RASTER_URL,
            "file": raster.name,
            "sha256": digest,
            "crs": str(source.crs),
            "unassignedPopulation": float(totals[0]),
        }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("boundaries", type=Path, help="HDX syr_admin_boundaries.geojson.zip")
    parser.add_argument("output", type=Path)
    parser.add_argument("--raster", type=Path, help="Verified 2025 LandScan Mosaic Syria v2 count GeoTIFF")
    args = parser.parse_args()

    features, geometries = load_boundaries(args.boundaries)
    paths = map_paths(geometries)
    populations, raster = [None] * len(CODES), None
    if args.raster:
        totals, raster = count_population(geometries, args.raster)
        populations = [round(value) for value in totals[1:]]

    governorates = [
        {"code": props["adm1_pcode"], "name": {"ar": props["adm1_name1"], "en": props["adm1_name"]},
         "path": path, "population": population}
        for props, path, population in zip((f["properties"] for f in features), paths, populations, strict=True)
    ]
    dataset = {
        "boundaries": {"source": "OCHA / HDX Syria COD-AB v02", "sourceUrl": BOUNDARY_URL},
        "raster": raster,
        "total": sum(populations) if raster else None,
        "governorates": governorates,
    }
    args.output.write_text(json.dumps(dataset, ensure_ascii=False, separators=(",", ":")) + "\n")


if __name__ == "__main__":
    main()
