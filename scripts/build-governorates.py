"""Build the Syria governorate map from OCHA COD-AB and the selected 2025 population raster."""

import argparse
import hashlib
import json
from math import cos, isclose, radians
from pathlib import Path
from zipfile import ZipFile

from shapely import coverage_is_valid, coverage_simplify, union_all
from shapely.geometry import mapping, shape

CODES = [f"SY{index:02d}" for index in range(1, 15)]
AMBIENT_MEMBER = "landscan-mosaic-2025/ambient/landscan-mosaic-2025-ambient.tif"
RASTER_URL = "https://doi.org/10.48690/LSM/1MHC-AQ17"
BOUNDARIES = {
    "source": "OCHA / HDX Syria COD-AB v02",
    "sourceUrl": "https://data.humdata.org/dataset/cod-ab-syr",
    "license": "CC BY 3.0 IGO",
    "licenseUrl": "https://creativecommons.org/licenses/by/3.0/igo/",
}


def load_boundaries(archive):
    with ZipFile(archive) as zipped:
        collection = json.loads(zipped.read("syr_admin1.geojson"))
        country, = json.loads(zipped.read("syr_admin0.geojson"))["features"]
    features = sorted(collection["features"], key=lambda feature: feature["properties"]["adm1_pcode"])
    if [feature["properties"]["adm1_pcode"] for feature in features] != CODES:
        raise ValueError("Expected all fourteen unique OCHA governorate P-codes")
    geometries = [shape(feature["geometry"]) for feature in features]
    national_boundary = shape(country["geometry"])
    if any(feature["properties"]["version"] != "v02" for feature in [country, *features]):
        raise ValueError("Expected OCHA COD-AB v02 boundaries")
    if any(geometry.is_empty or not geometry.is_valid for geometry in [national_boundary, *geometries]):
        raise ValueError("OCHA boundary geometry is invalid")
    union = union_all(geometries)
    if not isclose(sum(geometry.area for geometry in geometries), union.area, abs_tol=1e-8, rel_tol=0):
        raise ValueError("OCHA governorate polygons overlap")
    if not union.equals(national_boundary):
        raise ValueError("OCHA governorates do not cover the national boundary")
    return features, geometries, national_boundary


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


def aggregate_population(geometries, national_boundary, source, *, boundless):
    import numpy as np
    from rasterio.features import geometry_window, rasterize
    from rasterio.windows import Window

    zones = [(mapping(geometry), index) for index, geometry in enumerate(geometries, start=1)]
    country = mapping(national_boundary)
    totals = np.zeros(len(zones) + 1, dtype="float64")
    valid_cells = np.zeros(len(totals), dtype="int64")
    no_data_cells = np.zeros(len(totals), dtype="int64")
    outside_population = 0.0
    national_population = 0.0

    extent = geometry_window(source, [country], boundless=True)
    if not boundless and extent != geometry_window(source, [country]):
        raise ValueError("The raster does not cover the OCHA national extent")
    outside_raster_cells = 0
    block_height = source.block_shapes[0][0]
    first_row, end_row = int(extent.row_off), int(extent.row_off + extent.height)
    for row in range(first_row, end_row, block_height):
        window = Window(extent.col_off, row, extent.width, min(block_height, end_row - row))
        values = source.read(1, window=window, masked=True, boundless=boundless)
        missing = np.ma.getmaskarray(values)
        valid = ~missing
        if not np.isfinite(values.data[valid]).all() or (values.data[valid] < 0).any():
            raise ValueError("Raster contains invalid population counts")
        grid = dict(out_shape=values.shape, transform=source.window_transform(window), dtype="uint8")
        labels = rasterize(zones, **grid)
        in_syria = rasterize([country], **grid).astype(bool)
        if np.any((labels != 0) & ~in_syria):
            raise ValueError("An assigned cell is outside the OCHA national boundary")
        if boundless:
            row_indices = np.arange(row, row + int(window.height))
            column_indices = np.arange(int(window.col_off), int(window.col_off + window.width))
            outside = ((row_indices[:, None] < 0) | (row_indices[:, None] >= source.height)
                       | (column_indices[None, :] < 0) | (column_indices[None, :] >= source.width))
            if np.any(outside & valid):
                raise ValueError("Pixels beyond the native raster must be marked as missing")
            outside_raster_cells += int(np.count_nonzero(in_syria & outside))
        counted = in_syria & valid
        totals += np.bincount(labels[counted], weights=values.data[counted], minlength=len(totals))
        valid_cells += np.bincount(labels[counted], minlength=len(totals))
        no_data_cells += np.bincount(labels[in_syria & missing], minlength=len(totals))
        national_population += values.data[counted].sum(dtype="float64")
        outside_population += values.data[~in_syria & valid].sum(dtype="float64")

    if not np.all(totals[1:] > 0) or valid_cells[0] or no_data_cells[0]:
        raise ValueError("The ADM1 labels must assign every in-country cell and each governorate must have population")
    if not isclose(float(totals[1:].sum()), national_population, abs_tol=1e-5, rel_tol=0):
        raise ValueError("Summed governorate counts do not match the independent ADM0 mask")

    coverage = {
        "validCells": int(valid_cells.sum()),
        "noDataCells": int(no_data_cells.sum()),
        "noDataByGovernorate": {code: int(count) for code, count in zip(CODES, no_data_cells[1:], strict=True) if count},
        "unassignedPopulation": float(totals[0]),
        "unroundedPopulation": round(national_population, 6),
        "excludedPopulationInBoundingBox": round(outside_population, 6),
    }
    if boundless:
        coverage["outsideRasterCells"] = outside_raster_cells
    return [round(float(value)) for value in totals[1:]], coverage


def count_population(geometries, national_boundary, archive):
    import rasterio
    from rasterio.transform import from_origin

    # GDAL can read the full-resolution tiles directly from the local ZIP.
    with rasterio.open(f"/vsizip/{archive.resolve()}/{AMBIENT_MEMBER}") as source:
        tags = source.tags()
        if (source.count != 1 or source.crs is None or source.crs.to_epsg() != 4326
                or source.shape != (216_000, 432_000)
                or not source.transform.almost_equals(from_origin(-180, 90, 1 / 1200, 1 / 1200), precision=1e-12)
                or source.nodata != -9999 or source.scales != (1.0,) or source.offsets != (0.0,)
                or tags.get("DOI", "").lower() != RASTER_URL.lower()
                or tags.get("YEAR") != "2025" or tags.get("PRODUCT") != "ambient population"
                or tags.get("UNITS") != "persons per pixel" or tags.get("AGGREGATION") != "sum"):
            raise ValueError("Expected the native 2025 LandScan Mosaic global ambient population-count layer")

        populations, coverage = aggregate_population(geometries, national_boundary, source, boundless=False)

    with ZipFile(archive) as zipped, zipped.open(AMBIENT_MEMBER) as file:
        digest = hashlib.file_digest(file, "sha256").hexdigest()
    raster = {
        "source": "Oak Ridge National Laboratory, LandScan Mosaic 2025: Global Dynamic Population, Version 1.0",
        "sourceUrl": RASTER_URL,
        "license": "CC BY 4.0",
        "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
        "referenceYear": 2025,
        "releaseDate": "2026-08-07",
        "layer": "ambient",
        "resolutionArcSeconds": 3,
        "unit": "persons per cell",
        "file": AMBIENT_MEMBER,
        "sha256": digest,
    }
    return populations, raster, coverage


WORLDPOP_FILE = "syr_pop_2025_CN_100m_R2025A_v1.tif"
WORLDPOP_URL = "https://data.worldpop.org/GIS/Population/Global_2015_2030/R2025A/2025/SYR/v1/100m/constrained/" + WORLDPOP_FILE
WORLDPOP_SHA256 = "177021f6101cc6acb68b5c3dd97644c88d4b731e17129325d38dd254e161d6cf"


def count_worldpop(geometries, national_boundary, path):
    import rasterio

    with path.open("rb") as file:
        digest = hashlib.file_digest(file, "sha256").hexdigest()
    if digest != WORLDPOP_SHA256:
        raise ValueError("Expected the pinned WorldPop Syria 2025 R2025A v1 GeoTIFF")
    with rasterio.open(path) as source:
        if (source.count != 1 or source.crs is None or source.crs.to_epsg() != 4326
                or source.shape != (6011, 7992) or source.nodata != -99999
                or source.scales != (1.0,) or source.offsets != (0.0,)
                or source.tags().get("TIFFTAG_DOCUMENTNAME") != WORLDPOP_FILE.removesuffix(".tif")
                or source.tags().get("TIFFTAG_COPYRIGHT") != "CC-BY-4.0"):
            raise ValueError("Unexpected WorldPop grid or attribution metadata")
        populations, coverage = aggregate_population(geometries, national_boundary, source, boundless=True)
    raster = {
        "source": "Bondarenko et al. (2025), WorldPop, University of Southampton",
        "sourceUrl": "https://hub.worldpop.org/geodata/summary?id=75631",
        "downloadUrl": WORLDPOP_URL,
        "doi": "10.5258/SOTON/WP00839",
        "methodologyUrl": "https://data.worldpop.org/repo/prj/Global_2015_2030/R2025A/doc/Global2_Release_Statement_R2025A_v1.pdf",
        "license": "CC BY 4.0",
        "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
        "referenceYear": 2025,
        "referenceDate": "2025-01-01",
        "productionDate": "2025-09-01",
        "version": "R2025A v1",
        "layer": "settlement-constrained population",
        "resolutionArcSeconds": 3,
        "unit": "persons per cell",
        "file": WORLDPOP_FILE,
        "sha256": digest,
    }
    return populations, raster, coverage

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("boundaries", type=Path, help="HDX syr_admin_boundaries.geojson.zip")
    parser.add_argument("output", type=Path, help="Simplified SVG paths keyed by OCHA P-code")
    parser.add_argument("--landscan", type=Path, help="ORNL landscan-mosaic_global-2025-assets.zip")
    parser.add_argument("--worldpop", type=Path, help="WorldPop Syria 2025 R2025A v1 GeoTIFF")
    parser.add_argument("--population-output", type=Path, help="Attributed governorate estimates JSON")
    args = parser.parse_args()
    if (args.landscan and args.worldpop) or bool(args.landscan or args.worldpop) != bool(args.population_output):
        parser.error("Use --population-output with exactly one of --landscan or --worldpop")

    features, geometries, country = load_boundaries(args.boundaries)
    paths = dict(zip(CODES, map_paths(geometries), strict=True))
    if args.population_output:
        if args.worldpop:
            populations, raster, coverage = count_worldpop(geometries, country, args.worldpop)
        else:
            populations, raster, coverage = count_population(geometries, country, args.landscan)
        with args.boundaries.open("rb") as file:
            boundaries = {**BOUNDARIES, "sha256": hashlib.file_digest(file, "sha256").hexdigest()}
        dataset = {
            "raster": raster,
            "boundaries": boundaries,
            "method": {
                "ar": "جُمعت تقديرات السكان على مدار ٢٤ ساعة بإسناد كل خلية إلى المحافظة التي يقع فيها مركزها. استُبعدت الخلايا خارج الحدود والخلايا التي لا تتوفر لها بيانات. قُرّب تقدير كل محافظة إلى أقرب عدد صحيح ثم جُمعت القيم المقرّبة.",
                "en": "Modelled 24-hour average population counts were summed by the governorate containing each cell centre. Cells outside the boundaries and cells with no data were excluded. Each governorate estimate was rounded to the nearest person, then the rounded values were added.",
            },
            "coverage": coverage,
            "total": sum(populations),
            "governorates": [
                {"code": props["adm1_pcode"], "name": {"ar": props["adm1_name1"], "en": props["adm1_name"]},
                 "population": population}
                for props, population in zip((feature["properties"] for feature in features), populations, strict=True)
            ],
        }
        if args.worldpop:
            dataset["method"] = {
                "ar": "جُمعت تقديرات WorldPop لكل محافظة بإسناد الخلايا بحسب موقع مركزها. استُبعدت الخلايا خارج الحدود والخلايا التي لا تتوفر لها بيانات، بما فيها الخلايا التي تقع خارج امتداد الملف. قُرّبت تقديرات المحافظات إلى أقرب عدد صحيح ثم جُمعت.",
                "en": "WorldPop counts were summed by the governorate containing each cell centre. Cells outside the boundaries and cells with no data, including cells beyond the raster extent, were excluded. Each governorate estimate was rounded to the nearest person, then the rounded values were added.",
            }
        args.population_output.write_text(json.dumps(dataset, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    args.output.write_text(json.dumps(paths, separators=(",", ":")) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
