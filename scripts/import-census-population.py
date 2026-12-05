"""Extract the national Syria series from the Census Bureau IDB bulk download."""

import argparse
import csv
from datetime import date
from hashlib import sha256
import io
import json
from pathlib import Path
from math import isfinite
from zipfile import ZipFile


SOURCE_SHA256 = "d6c64e0a0dbfb3ae8e3c819476a043b9844ea3c2c30b92d53a305ec6f6eb5cff"

COLUMNS = {
    "total_fertility_births_per_woman": "TFR",
    "life_expectancy_at_birth_years": "E0",
    "infant_mortality_per_1000": "IMR",
    "under_five_mortality_per_1000": "MR0_4",
}


def observation(row):
    record = {"year": int(row["#YR"]), "population": int(row["POP"])}
    for measure, column in COLUMNS.items():
        if row[column]:
            value = float(row[column])
            if not isfinite(value) or value < 0:
                raise ValueError(f"Invalid Syria {column} value in {record['year']}")
            record[measure] = value
    return record


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("archive", type=Path)
    parser.add_argument("output", type=Path)
    parser.add_argument("--retrieved", type=date.fromisoformat)
    args = parser.parse_args()

    with ZipFile(args.archive) as archive:
        release = archive.read("readme.txt").decode().splitlines()[1].strip()
        if release != "November 2026 Release":
            raise ValueError(f"Expected the November 2026 release, got {release}")
        with archive.open("idb5yr.txt") as file:
            rows = csv.DictReader(io.TextIOWrapper(file), delimiter="|")
            observations = sorted(
                (
                    observation(row)
                    for row in rows
                    if row["GEO_ID"] == "W140000WOSY" and row["POP"].isdigit()
                ),
                key=lambda row: row["year"],
            )

    if [row["year"] for row in observations] != list(range(1950, 2101)):
        raise ValueError("Syria series must cover every year from 1950 through 2100")

    with args.archive.open("rb") as file:
        digest = sha256()
        for block in iter(lambda: file.read(1024 * 1024), b""):
            digest.update(block)

    if digest.hexdigest() != SOURCE_SHA256:
        parser.error("The archive differs from the pinned November 2026 IDB snapshot.")

    dataset = {
        "country": "SYR",
        "source": "U.S. Census Bureau, International Database, November 2026 release",
        "source_url": "https://www.census.gov/programs-surveys/international-programs/data/tools/international-data-base/idb-release-notes/2026.html",
        "source_file": "https://www.census.gov/data-tools/demo/data/idb/dataset/idbzip.zip",
        "population_reference_date": "1 July",
        "source_column": "idb5yr.txt: W140000WOSY, POP",
        "terms_url": "https://www.census.gov/about/policies/citation.html",
        "source_columns": {"population": "POP", **COLUMNS},
        "source_sha256": digest.hexdigest(),
        "observations": observations,
    }
    if args.retrieved:
        dataset["retrieved"] = args.retrieved.isoformat()
    args.output.write_text(json.dumps(dataset, indent=2) + "\n")


if __name__ == "__main__":
    main()
