"use client"

import { useState } from "react"
import { useLanguage } from "@/contexts/LanguageContext"
import map from "@/data/drafts/syria-governorates.json"

const bands = [
  { limit: 500_000, color: "#dcefe9", en: "Under 0.5m", ar: "أقل من ٠٫٥ مليون" },
  { limit: 1_000_000, color: "#abd6c9", en: "0.5–1m", ar: "٠٫٥–١ مليون" },
  { limit: 2_000_000, color: "#65b29f", en: "1–2m", ar: "١–٢ مليون" },
  { limit: 3_000_000, color: "#338776", en: "2–3m", ar: "٢–٣ ملايين" },
  { limit: Infinity, color: "#125b50", en: "3m or more", ar: "٣ ملايين فأكثر" },
]

const text = {
  ar: {
    mapTitle: "السكان حسب المحافظة",
    mapDescription: "LandScan Mosaic Syria v2 · ٢٠٢٥",
    missing: "تقديرات السكان بانتظار التحقق من ملف بيانات LandScan Mosaic Syria v2. اختر محافظة لعرض حدودها ورمزها.",
    selectRegion: "المحافظة",
    allRegions: "جميع المحافظات",
    estimate: "تقدير عدد السكان",
    total: "مجموع سكان المحافظات الـ١٤",
    boundarySource: "الحدود الإدارية من أوتشا",
    mapSource: "LandScan من مختبر أوك ريدج",
    mapMethod: "يُسند عدد سكان كل خلية إلى المحافظة التي يقع فيها مركزها. تُستبعد الخلايا خارج حدود المحافظات. عُرضت الحدود بصورة مبسّطة على الخريطة.",
  },
  en: {
    mapTitle: "Population by governorate",
    mapDescription: "LandScan Mosaic Syria v2 · 2025",
    missing: "Population estimates are pending verification of the LandScan Mosaic Syria v2 count raster. Select a governorate to see its boundary and code.",
    selectRegion: "Governorate",
    allRegions: "All governorates",
    estimate: "Estimated population",
    total: "Total across the 14 governorates",
    boundarySource: "OCHA administrative boundaries",
    mapSource: "ORNL LandScan",
    mapMethod: "Each count cell is assigned to the governorate containing its centre. Cells outside the governorate boundaries are excluded. The map uses simplified outlines for display.",
  },
}

interface Governorate {
  code: string
  name: { ar: string; en: string }
  path: string
  population: number | null
}

const governorates: Governorate[] = map.governorates

export default function GovernorateMap() {
  const { language } = useLanguage()
  const labels = text[language]
  const number = new Intl.NumberFormat(language === "ar" ? "ar-SY" : "en", { maximumFractionDigits: 0 })
  const [selectedRegion, setSelectedRegion] = useState("")
  const selected = governorates.find(region => region.code === selectedRegion)
  const selectedPopulation: number | null = selected ? selected.population : map.total

  return (
    <section id="governorates" aria-labelledby="map-title" className="space-y-4 rounded-xl border bg-card p-4 sm:p-7">
      <div>
        <h2 id="map-title" className="text-2xl font-bold">{labels.mapTitle}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{labels.mapDescription}</p>
      </div>
      <div className="grid items-start gap-4 md:grid-cols-[minmax(0,1fr)_15rem]">
        <svg viewBox="0 0 800 500" role="group" aria-labelledby="map-title" className="w-full rounded-lg border bg-[#f4f7f4]">
          {governorates.map(region => {
            const active = region.code === selectedRegion
            const population = region.population
            const fill = population === null ? "#d6e3dc" : bands.find(band => population < band.limit)?.color
            const select = () => setSelectedRegion(active ? "" : region.code)
            return (
              <path key={region.code} d={region.path} fill={fill} fillRule="evenodd"
                stroke={active ? "#083d33" : "#fff"} strokeWidth={active ? 3 : 1}
                role="button" tabIndex={0} aria-pressed={active}
                aria-label={population === null ? region.name[language] : `${region.name[language]} · ${number.format(population)}`}
                className="cursor-pointer hover:brightness-90 focus-visible:stroke-[#083d33] focus-visible:stroke-[3]"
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
            {selected && <p dir="ltr" className="text-start text-sm text-muted-foreground">{selected.code}</p>}
            {selectedPopulation !== null && (
              <>
                <p className="mt-2 text-2xl font-bold tabular-nums">{number.format(selectedPopulation)}</p>
                <p className="text-sm">{selected ? labels.estimate : labels.total}</p>
              </>
            )}
          </div>
          {map.raster ? (
            <ul className="space-y-1 text-sm">
              {bands.map(band => <li key={band.color} className="flex items-center gap-2"><span className="size-3 rounded-sm" style={{ backgroundColor: band.color }} />{band[language]}</li>)}
            </ul>
          ) : <p className="text-sm text-muted-foreground">{labels.missing}</p>}
        </div>
      </div>
      {map.raster && <p className="text-sm text-muted-foreground">{labels.mapMethod}</p>}
      <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm underline underline-offset-2">
        <a href={map.boundaries.sourceUrl}>{labels.boundarySource}</a>
        <a href="https://landscan.ornl.gov/">{labels.mapSource}</a>
      </div>
    </section>
  )
}
