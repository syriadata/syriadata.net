"use client"

import { useState } from "react"
import { useLanguage } from "@/contexts/LanguageContext"
import paths from "@/data/syria-governorate-paths.json"
import { publicAssetPath } from "@/lib/utils"
import landScan from "../../public/data/syria-governorate-population-landscan2025.json"
import worldPop from "../../public/data/syria-governorate-population-worldpop2025.json"

const bands = [
  { limit: 500_000, color: "#dcefe9", en: "Under 0.5m", ar: "أقل من ⁦٠.٥⁩ مليون" },
  { limit: 1_000_000, color: "#abd6c9", en: "0.5–1m", ar: "⁦٠.٥–١⁩ مليون" },
  { limit: 2_000_000, color: "#65b29f", en: "1–2m", ar: "١–٢ مليون" },
  { limit: 3_000_000, color: "#338776", en: "2–3m", ar: "٢–٣ ملايين" },
  { limit: Infinity, color: "#125b50", en: "3m or more", ar: "٣ ملايين فأكثر" },
]

const text = {
  ar: {
    mapTitle: "السكان حسب المحافظة",
    chooseSource: "مصدر تقديرات السكان",
    selectRegion: "المحافظة",
    allRegions: "جميع المحافظات",
    estimate: "تقدير عدد السكان",
    total: "مجموع سكان المحافظات الـ١٤",
    boundarySource: "الحدود الإدارية من أوتشا",
    mapCoverage: (count: string) => `توجد ${count} خلية بلا بيانات داخل الحدود الإدارية. عُرضت الحدود بصورة مبسّطة على الخريطة.`,
    outsideRaster: (count: string) => `من هذه الخلايا، تقع ${count} خلية خارج امتداد ملف WorldPop.`,
    download: "تنزيل تقديرات المحافظات (JSON)",
  },
  en: {
    mapTitle: "Population by governorate",
    chooseSource: "Population estimate source",
    selectRegion: "Governorate",
    allRegions: "All governorates",
    estimate: "Estimated population",
    total: "Total across the 14 governorates",
    boundarySource: "OCHA administrative boundaries",
    mapCoverage: (count: string) => `There are ${count} cells with no data inside the administrative boundaries. The map uses simplified outlines for display.`,
    outsideRaster: (count: string) => `Of those cells, ${count} are beyond the WorldPop file extent.`,
    download: "Download governorate estimates (JSON)",
  },
}

const mapSources = {
  landScan: {
    name: "LandScan Mosaic 2025",
    attribution: { ar: "LandScan Mosaic من مختبر أوك ريدج الوطني", en: "LandScan Mosaic from Oak Ridge National Laboratory" },
    description: { ar: "تقدير متوسط عدد الأشخاص الموجودين على مدار ٢٤ ساعة لعام ٢٠٢٥، من الإصدار العالمي ١.٠.", en: "Modelled 24-hour average population present in 2025, global version 1.0." },
    data: landScan,
    download: "/data/syria-governorate-population-landscan2025.json",
  },
  worldPop: {
    name: "WorldPop 2025 · R2025A v1",
    attribution: { ar: "WorldPop من جامعة ساوثهامبتون", en: "WorldPop from the University of Southampton" },
    description: { ar: "تقديرات السكان المقيمين في ١ كانون الثاني ٢٠٢٥ موزّعة على مناطق الاستيطان، من إصدار ألفا R2025A v1.", en: "Modelled resident population on 1 January 2025, allocated to settlement areas, from the R2025A v1 alpha release." },
    data: worldPop,
    download: "/data/syria-governorate-population-worldpop2025.json",
  },
} as const

type MapSource = keyof typeof mapSources
const mapPaths: Record<string, string> = paths

export default function GovernorateMap() {
  const { language } = useLanguage()
  const labels = text[language]
  const number = new Intl.NumberFormat(language === "ar" ? "ar-SY" : "en", { maximumFractionDigits: 0 })
  const [selectedRegion, setSelectedRegion] = useState("")
  const [sourceId, setSourceId] = useState<MapSource>("landScan")
  const source = mapSources[sourceId]
  const map = source.data
  const governorates = map.governorates
  const selected = governorates.find(region => region.code === selectedRegion)
  const selectedPopulation = selected?.population ?? map.total

  return (
    <section id="governorates" aria-labelledby="map-title" className="space-y-4 rounded-xl border bg-card p-4 sm:p-7">
      <div>
        <h2 id="map-title" className="text-2xl font-bold">{labels.mapTitle}</h2>
        <p aria-live="polite" className="mt-1 text-sm text-muted-foreground">{source.description[language]}</p>
        <label className="mt-3 grid max-w-sm gap-1 text-sm font-medium">
          {labels.chooseSource}
          <select value={sourceId} onChange={event => setSourceId(event.target.value === "worldPop" ? "worldPop" : "landScan")} className="rounded-md border bg-background p-2">
            {Object.entries(mapSources).map(([id, option]) => <option key={id} value={id}>{option.name}</option>)}
          </select>
        </label>
      </div>
      <div className="grid items-start gap-4 md:grid-cols-[minmax(0,1fr)_15rem]">
        <svg viewBox="0 0 800 500" role="group" aria-labelledby="map-title" className="w-full rounded-lg border bg-[#f4f7f4]">
          {governorates.map(region => {
            const active = region.code === selectedRegion
            const population = region.population
            const fill = bands.find(band => population < band.limit)?.color
            const select = () => setSelectedRegion(active ? "" : region.code)
            return (
              <path key={region.code} d={mapPaths[region.code]} fill={fill} fillRule="evenodd"
                stroke={active ? "#152f29" : "#59736a"} strokeWidth={active ? 3 : 1.5}
                role="button" tabIndex={0} aria-pressed={active}
                aria-label={`${region.name[language]} · ${number.format(population)}`}
                className="cursor-pointer hover:brightness-90 focus-visible:outline-none focus-visible:aria-[pressed=false]:stroke-[3] focus-visible:aria-[pressed=false]:[stroke-dasharray:3_2]"
                onClick={select}
                onKeyDown={event => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault()
                    select()
                  }
                }}
              >
                <title>{region.name[language]}</title>
              </path>
            )
          })}
        </svg>
        <div className="space-y-4">
          <div>
            <label htmlFor="governorate" className="block text-sm font-medium">{labels.selectRegion}</label>
            <select id="governorate" value={selectedRegion} onChange={event => setSelectedRegion(event.target.value)} className="mt-1 w-full rounded-md border bg-background p-2">
              <option value="">{labels.allRegions}</option>
              {governorates.map(region => <option value={region.code} key={region.code}>{region.name[language]}</option>)}
            </select>
          </div>
          <div aria-live="polite" className="rounded-lg bg-muted p-4">
            <p className="font-semibold">{selected?.name[language] ?? labels.allRegions}</p>
            {selected && <p className="text-sm text-muted-foreground"><bdi>{selected.code}</bdi></p>}
            <p className="mt-2 text-2xl font-bold tabular-nums">{number.format(selectedPopulation)}</p>
            <p className="text-sm">{selected ? labels.estimate : labels.total}</p>
          </div>
          <ul className="space-y-1 text-sm">
            {bands.map(band => <li key={band.color} className="flex items-center gap-2"><span className="size-3 rounded-sm" style={{ backgroundColor: band.color }} />{band[language]}</li>)}
          </ul>
        </div>
      </div>
      <p className="text-sm text-muted-foreground">
        {map.method[language]} {labels.mapCoverage(number.format(map.coverage.noDataCells))}
        {sourceId === "worldPop" && ` ${labels.outsideRaster(number.format(worldPop.coverage.outsideRasterCells))}`}
      </p>
      <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm underline underline-offset-2">
        <a href={map.raster.sourceUrl}>{source.attribution[language]}</a>
        <a href={map.raster.licenseUrl}>{map.raster.license}</a>
        <a href={map.boundaries.sourceUrl}>{labels.boundarySource}</a>
        <a href={publicAssetPath(source.download)} download>{labels.download}</a>
      </div>
    </section>
  )
}
