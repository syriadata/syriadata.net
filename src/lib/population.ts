interface PopulationObservation {
  year: number
  population: number
}

export function commonPopulationYears(un: PopulationObservation[], census: PopulationObservation[]) {
  const censusByYear = new Map(census.map(({ year, population }) => [year, population]))

  return un.flatMap(({ year, population }) => {
    const idb = censusByYear.get(year)
    return idb === undefined ? [] : [{ year, un: population, idb }]
  }).sort((a, b) => a.year - b.year)
}
