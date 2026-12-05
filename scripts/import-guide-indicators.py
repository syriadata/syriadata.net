"""Extract Syria's annual UN, UNICEF and World Bank indicators from pinned input files."""

import argparse
import csv
from datetime import date
import gzip
from hashlib import sha256
import json
from math import isfinite
from pathlib import Path


COUNTRY = "SYR"
PINNED_INPUTS = {
    "wpp": "286ac36bb1415e2e1ade03acfef0a29f0e4c087e2f78e38c48f50c5df89082bc",
    "unicef": "9e55418fe52570fbdec3e7d3cb6cec1e836af0921be50678101652604fc110f5",
    "electricity": "15fad26760e034e9163c00d83e38a626191362bba2817f5718d077cb07036eb4",
    "water": "a7ce4696e2d562e1c6a35b8c2bfc646aab4850e8828624e25810ed59342f2102",
}
WPP_FILE = "https://population.un.org/wpp/assets/Excel%20Files/1_Indicator%20(Standard)/CSV_FILES/WPP2024_Demographic_Indicators_Medium.csv.gz"
UNICEF_API = "https://sdmx.data.unicef.org/ws/public/sdmxapi/rest/data/UNICEF,GLOBAL_DATAFLOW,1.0/SYR.CME_MRY0+CME_MRY0T4.?format=csv"
MORTALITY = {"CME_MRY0": "infant", "CME_MRY0T4": "under_five"}
SERVICES = {
    "EG.ELC.ACCS.ZS": "Tracking SDG 7, World Bank Global Electrification Database",
    "SH.H2O.BASW.ZS": "WHO/UNICEF Joint Monitoring Programme for Water Supply, Sanitation and Hygiene",
}


def digest(path):
    with path.open("rb") as file:
        return sha256(file.read()).hexdigest()


def ordered(rows):
    result = sorted(rows, key=lambda row: row["year"])
    if not result or len({row["year"] for row in result}) != len(result):
        raise ValueError("Missing or duplicate Syria years")
    return result


def wpp_snapshot(path, retrieved):
    with gzip.open(path, "rt", encoding="utf-8-sig", newline="") as file:
        rows = ordered([
            {
                "year": int(row["Time"]),
                "status": "estimate" if int(row["Time"]) < 2024 else "medium_projection",
                "population": round(float(row["TPopulation1July"]) * 1000),
                "median_age_years": float(row["MedianAgePop"]),
                "total_fertility_births_per_woman": float(row["TFR"]),
                "life_expectancy_at_birth_years": float(row["LEx"]),
            }
            for row in csv.DictReader(file)
            if row["ISO3_code"] == COUNTRY and row["Variant"] == "Medium" and int(row["Time"]) <= 2100
        ])
    if [row["year"] for row in rows] != list(range(1950, 2101)):
        raise ValueError("Expected the full UN 1950–2100 series")
    return {
        "country": COUNTRY,
        "source": "United Nations, Department of Economic and Social Affairs, Population Division. World Population Prospects 2024, Online Edition.",
        "source_url": "https://population.un.org/wpp/", "source_file": WPP_FILE,
        "methodology_url": "https://population.un.org/wpp/assets/Files/WPP2024_Methodology.pdf",
        "license": "CC BY 3.0 IGO", "license_url": "https://creativecommons.org/licenses/by/3.0/igo/",
        "retrieved": retrieved, "source_sha256": digest(path), "population_reference_date": "1 July",
        "note": "Estimates through 2023; medium projections from 2024. Population is expressed in persons, converted from thousands in the source.",
        "source_columns": {"population": "TPopulation1July", "median_age_years": "MedianAgePop", "total_fertility_births_per_woman": "TFR", "life_expectancy_at_birth_years": "LEx"},
        "observations": rows,
    }


def unicef_snapshot(path, retrieved):
    measures = {key: [] for key in MORTALITY.values()}
    with path.open(encoding="utf-8-sig", newline="") as file:
        for row in csv.DictReader(file):
            if (row["REF_AREA"] != COUNTRY or row["INDICATOR"] not in MORTALITY or
                    row["DATA_SOURCE"] != "UN_IGME" or row["UNIT_MEASURE"] != "D_PER_1000_B"):
                raise ValueError("Unexpected UNICEF mortality series")
            if row["SEX"] != "_T" or row["AGE"] != "_T":
                continue
            value, lower, upper = [float(row[key]) for key in ("OBS_VALUE", "LOWER_BOUND", "UPPER_BOUND")]
            if not 0 <= lower <= value <= upper <= 1000:
                raise ValueError("Invalid UNICEF mortality estimate or bounds")
            measures[MORTALITY[row["INDICATOR"]]].append({
                "year": int(row["TIME_PERIOD"]), "value": value, "uncertainty": {"lower": lower, "upper": upper},
            })
    return {
        "country": COUNTRY, "release": "UN IGME 2025 estimates, published 2026", "retrieved": retrieved,
        "publisher": "UN Inter-agency Group for Child Mortality Estimation via UNICEF Data",
        "sourceUrl": "https://data.unicef.org/country/syr/", "apiUrl": UNICEF_API,
        "methodologyUrl": "https://data.unicef.org/topic/child-survival/under-five-mortality/",
        "sourceSha256": digest(path), "license": "CC BY 3.0 IGO", "licenseUrl": "https://creativecommons.org/licenses/by/3.0/igo/",
        "sourceIndicators": MORTALITY, "unit": "deaths per 1,000 live births", "sex": "both sexes",
        "observations": {measure: ordered(rows) for measure, rows in measures.items()},
    }


def service_snapshot(path, code, retrieved):
    metadata, rows = json.loads(path.read_text())
    date.fromisoformat(metadata["lastupdated"])
    if metadata["sourceid"] != "2" or metadata["pages"] != 1 or metadata["total"] != len(rows):
        raise ValueError("Expected one complete WDI response")
    years = set()
    observations = []
    for row in rows:
        year, value = int(row["date"]), row["value"]
        if row["countryiso3code"] != COUNTRY or row["indicator"]["id"] != code or year in years:
            raise ValueError(f"Unexpected WDI record for {code}")
        years.add(year)
        if value is not None:
            if not isfinite(value) or not 0 <= value <= 100:
                raise ValueError(f"Invalid percentage for {code}")
            observations.append({"year": year, "value": value})
    return {
        "country": COUNTRY, "indicator": code, "release": metadata["lastupdated"], "retrieved": retrieved,
        "publisher": SERVICES[code], "unit": "percent of population", "sourceSha256": digest(path),
        "sourceUrl": f"https://data.worldbank.org/indicator/{code}?locations=SY",
        "apiUrl": f"https://api.worldbank.org/v2/country/{COUNTRY}/indicator/{code}?format=json&per_page=100",
        "methodologyUrl": f"https://databank.worldbank.org/metadataglossary/world-development-indicators/series/{code}",
        "license": "CC BY 4.0", "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
        "observations": ordered(observations),
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("wpp", type=Path)
    parser.add_argument("unicef", type=Path)
    parser.add_argument("electricity", type=Path)
    parser.add_argument("water", type=Path)
    parser.add_argument("output", type=Path)
    parser.add_argument("retrieved", type=date.fromisoformat)
    args = parser.parse_args()
    retrieved = args.retrieved.isoformat()
    for name, expected in PINNED_INPUTS.items():
        if digest(getattr(args, name)) != expected:
            parser.error(f"The {name} file does not match the pinned source snapshot. Review the release before updating it.")
    snapshots = {
        "syria-demographics-wpp2024.json": wpp_snapshot(args.wpp, retrieved),
        "syria-child-mortality-un-igme-2025.json": unicef_snapshot(args.unicef, retrieved),
        "syria-electricity-access-wdi-2026-11-11.json": service_snapshot(args.electricity, "EG.ELC.ACCS.ZS", retrieved),
        "syria-basic-drinking-water-wdi-2026-11-11.json": service_snapshot(args.water, "SH.H2O.BASW.ZS", retrieved),
    }
    for filename, snapshot in snapshots.items():
        (args.output / filename).write_text(json.dumps(snapshot, indent=2) + "\n")


if __name__ == "__main__":
    main()
