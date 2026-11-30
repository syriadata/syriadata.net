"use client"

import { useState } from "react"
import GovernorateMap from "@/components/governorate-map"
import { useLanguage } from "@/contexts/LanguageContext"
import { commonPopulationYears } from "@/lib/population"
import { publicAssetPath } from "@/lib/utils"
import un from "../../../public/data/syria-demographics-wpp2024.json"
import census from "../../../public/data/syria-population-idb2026.json"

const comparison = commonPopulationYears(un.observations, census.observations)
const firstYear = comparison[0].year
const lastYear = comparison[comparison.length - 1].year
const lastUnEstimate = un.observations.filter(row => row.status === "estimate").at(-1)!.year
const chartWidth = 760
const chartHeight = 310
const maxPopulation = Math.ceil(Math.max(...comparison.flatMap(row => [row.un, row.idb])) / 5e6) * 5e6
const x = (year: number) => 52 + (year - firstYear) * (chartWidth - 76) / (lastYear - firstYear)
const y = (population: number) => chartHeight - 34 - population * (chartHeight - 52) / maxPopulation

const colors = {
  un: "#03695d",
  idb: "#a34119",
}

const text = {
  en: {
    title: "Syria’s population",
    chartTitle: "How has Syria’s population changed?",
    chartDescription: "Midyear population in the years covered by both sources.",
    un: "UN World Population Prospects 2024",
    idb: "U.S. Census Bureau IDB, November 2026",
    projections: "UN projection",
    chartMethod: "The UN’s medium projection begins in 2024. The Census Bureau series uses estimates and projections from its November 2026 revision. Each series refers to 1 July.",
    year: "Year",
    million: "m",
    dataTable: "View the annual values",
    downloadUn: "Download UN data",
    downloadCensus: "Download Census Bureau data",
  },
  ar: {
    title: "سكان سوريا",
    chartTitle: "كيف تغيّر عدد سكان سوريا؟",
    chartDescription: "عدد السكان في منتصف السنة للأعوام المتاحة في كلا المصدرين.",
    un: "التوقعات السكانية للأمم المتحدة، إصدار ٢٠٢٤",
    idb: "قاعدة البيانات الدولية لمكتب الإحصاء الأميركي، تشرين الثاني ٢٠٢٦",
    projections: "إسقاط الأمم المتحدة",
    chartMethod: "يبدأ الإسقاط المتوسط للأمم المتحدة في ٢٠٢٤. تعرض سلسلة مكتب الإحصاء الأميركي تقديرات وإسقاطات إصدار تشرين الثاني ٢٠٢٦. تشير أرقام السلسلتين إلى ١ تموز من كل عام.",
    year: "السنة",
    million: " م",
    dataTable: "عرض القيم السنوية",
    downloadUn: "تنزيل بيانات الأمم المتحدة",
    downloadCensus: "تنزيل بيانات مكتب الإحصاء الأميركي",
  },
}

function seriesPath(rows: typeof comparison, series: "un" | "idb") {
  return rows.map((row, index) => {
    const command = rows[index - 1]?.year === row.year - 1 ? "L" : "M"
    return `${command}${x(row.year)},${y(row[series])}`
  }).join(" ")
}

const estimatePath = seriesPath(comparison.filter(row => row.year <= lastUnEstimate), "un")
const projectionPath = seriesPath(comparison.filter(row => row.year >= lastUnEstimate), "un")
const censusPath = seriesPath(comparison, "idb")

export default function Statistics() {
  const { language } = useLanguage()
  const labels = text[language]
  const number = new Intl.NumberFormat(language === "ar" ? "ar-SY" : "en", { maximumFractionDigits: 0 })
  const year = new Intl.NumberFormat(language === "ar" ? "ar-SY" : "en", { useGrouping: false })
  const [selectedIndex, setSelectedIndex] = useState(comparison.length - 1)
  const point = comparison[selectedIndex]

  return (
    <main className="container max-w-[1120px] space-y-10 px-4 py-8 sm:py-12">
      <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">{labels.title}</h1>

      <GovernorateMap />

      <section id="population-history" aria-labelledby="history-title" className="space-y-4 rounded-xl border bg-card p-4 sm:p-7">
        <div>
          <h2 id="history-title" className="text-2xl font-bold">{labels.chartTitle}</h2>
          <p className="mt-1 text-sm text-muted-foreground">{labels.chartDescription}</p>
        </div>
        <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
          <li className="flex items-center gap-2"><span className="w-5 border-t-2" style={{ borderColor: colors.un }} />{labels.un}</li>
          <li className="flex items-center gap-2"><span className="w-5 border-t-2 border-dashed" style={{ borderColor: colors.un }} />{labels.projections}</li>
          <li className="flex items-center gap-2"><span className="w-5 border-t-2" style={{ borderColor: colors.idb }} />{labels.idb}</li>
        </ul>
        <svg viewBox={`0 0 ${chartWidth} ${chartHeight}`} aria-labelledby="history-title history-caption" role="img" className="w-full [direction:ltr]">
          {Array.from({ length: maxPopulation / 5e6 + 1 }, (_, index) => index * 5e6).map(tick => (
            <g key={tick} className="text-[23px] text-muted-foreground sm:text-[16px]">
              <line x1={x(firstYear)} x2={x(lastYear)} y1={y(tick)} y2={y(tick)} stroke="#d7e0dc" />
              <text x={42} y={y(tick) + 5} textAnchor="end" fill="currentColor">{number.format(tick / 1e6)}{labels.million}</text>
            </g>
          ))}
          {[firstYear, 1970, 1990, 2010, lastYear].map(tick => (
            <text key={tick} x={x(tick)} y={chartHeight - 9} textAnchor="middle" fill="currentColor" className="text-[23px] text-muted-foreground sm:text-[16px]">{year.format(tick)}</text>
          ))}
          <path d={estimatePath} stroke={colors.un} fill="none" strokeWidth={3} />
          <path d={projectionPath} stroke={colors.un} fill="none" strokeWidth={3} strokeDasharray="5 4" />
          <path d={censusPath} stroke={colors.idb} fill="none" strokeWidth={3} />
          <line x1={x(point.year)} x2={x(point.year)} y1={y(maxPopulation)} y2={y(0)} stroke="#8c9a94" strokeDasharray="3 5" />
          <circle cx={x(point.year)} cy={y(point.un)} r={5} fill={colors.un} />
          <circle cx={x(point.year)} cy={y(point.idb)} r={5} fill={colors.idb} />
        </svg>
        <label className="flex items-center gap-3 text-sm font-semibold">
          {labels.year}
          <input className="w-full accent-[#03695d]" type="range" dir="ltr" min={0} max={comparison.length - 1} value={selectedIndex}
            aria-valuetext={year.format(point.year)} onChange={event => setSelectedIndex(Number(event.target.value))} />
          <span>{year.format(point.year)}</span>
        </label>
        <dl className="grid gap-2 rounded-lg bg-muted p-4 sm:grid-cols-2">
          <div><dt className="text-sm">{labels.un}{point.year > lastUnEstimate ? ` · ${labels.projections}` : ""}</dt><dd className="text-xl font-bold tabular-nums">{number.format(point.un)}</dd></div>
          <div><dt className="text-sm">{labels.idb}</dt><dd className="text-xl font-bold tabular-nums">{number.format(point.idb)}</dd></div>
        </dl>
        <p id="history-caption" className="text-sm text-muted-foreground">{labels.chartMethod}</p>
        <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm underline underline-offset-2">
          <a href={un.methodology_url}>{labels.un}</a>
          <a href={census.source_url}>{labels.idb}</a>
          <a href={publicAssetPath("/data/syria-demographics-wpp2024.json")} download>{labels.downloadUn}</a>
          <a href={publicAssetPath("/data/syria-population-idb2026.json")} download>{labels.downloadCensus}</a>
        </div>
        <details>
          <summary className="cursor-pointer font-medium">{labels.dataTable}</summary>
          <div className="max-h-96 overflow-auto">
            <table className="mt-2 w-full text-start text-sm tabular-nums">
              <thead><tr className="border-b"><th scope="col" className="p-2 text-start">{labels.year}</th><th scope="col" className="p-2 text-start">{labels.un}</th><th scope="col" className="p-2 text-start">{labels.idb}</th></tr></thead>
              <tbody>{comparison.map(row => (
                <tr key={row.year} className="border-b">
                  <th scope="row" className="p-2 text-start">{year.format(row.year)}</th>
                  <td className="p-2">{number.format(row.un)}{row.year > lastUnEstimate && <span className="block text-xs text-muted-foreground">{labels.projections}</span>}</td>
                  <td className="p-2">{number.format(row.idb)}</td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        </details>
      </section>
    </main>
  )
}
