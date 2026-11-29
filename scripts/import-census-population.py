"""Extract the national Syria series from the Census Bureau IDB bulk download."""

import argparse
import csv
import io
import json
from pathlib import Path
from zipfile import ZipFile


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("archive", type=Path)
    parser.add_argument("output", type=Path)
    args = parser.parse_args()

    with ZipFile(args.archive) as archive:
        release = archive.read("readme.txt").decode().splitlines()[1].strip()
        if release != "November 2026 Release":
            raise ValueError(f"Expected the November 2026 release, got {release}")
        with archive.open("idb5yr.txt") as file:
            rows = csv.DictReader(io.TextIOWrapper(file), delimiter="|")
            observations = sorted(
                (
                    {"year": int(row["#YR"]), "population": int(row["POP"])}
                    for row in rows
                    if row["GEO_ID"] == "W140000WOSY" and row["POP"].isdigit()
                ),
                key=lambda row: row["year"],
            )

    if [row["year"] for row in observations] != list(range(1950, 2101)):
        raise ValueError("Syria series must cover every year from 1950 through 2100")

    dataset = {
        "country": "SYR",
        "source": "U.S. Census Bureau, International Database, November 2026 release",
        "source_url": "https://www.census.gov/programs-surveys/international-programs/data/tools/international-data-base/idb-release-notes/2026.html",
        "source_file": "https://www.census.gov/data-tools/demo/data/idb/dataset/idbzip.zip",
        "population_reference_date": "1 July",
        "source_column": "idb5yr.txt: W140000WOSY, POP",
        "observations": observations,
    }
    args.output.write_text(json.dumps(dataset, indent=2) + "\n")


if __name__ == "__main__":
    main()
