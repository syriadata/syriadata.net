"use client"

import Link from "next/link"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { bulletinComparisonCsv, compareBulletinHistory, nationalHistory, type ExplorerRow } from "@/lib/cost-explorer"
import { formatPeriod, indicatorNumberFormatter } from "@/lib/indicator-export"
import type { Language } from "@/lib/indicator-view"
import { panelClass } from "./controls"
import { copy } from "./copy"

const rows = compareBulletinHistory(nationalHistory, 138, 139)
const archive = "/guide/datasets/wfp-syria-market-bulletins/"
const labels = {
  ar: { title: "مقارنة إصدارات نشرة الأسعار", description: "السجل الوطني لسلة الحد الأدنى للإنفاق لأسرة من خمسة أفراد، كما نشره برنامج الأغذية العالمي في الرسم ٤ من العددين ١٣٨ و١٣٩.", delta: "الفرق بين الإصدارين", incompatible: "وحدات غير متوافقة", cite: "نسخ الاستشهاد", cited: "تم نسخ الاستشهاد.", manual: "انسخ نص الاستشهاد من الحقل أدناه." },
  en: { title: "Compare market bulletin releases", description: "National Minimum Expenditure Basket for a household of five, as published in WFP Chart 4 in issues 138 and 139.", delta: "Difference between releases", incompatible: "Incompatible units", cite: "Copy citation", cited: "Citation copied.", manual: "Copy the citation from the field below." },
}

export default function BulletinComparison({ language }: { language: Language }) {
  const [feedback, setFeedback] = useState<"copied" | "manual" | null>(null)
  const t = labels[language]
  const ui = copy[language]
  const number = indicatorNumberFormatter(language, { maximumFractionDigits: 2 })
  const [citation, setCitation] = useState("")

  function download() {
    const url = URL.createObjectURL(new Blob([bulletinComparisonCsv(rows)], { type: "text/csv;charset=utf-8" }))
    const link = document.createElement("a")
    link.href = url
    link.download = "wfp-basket-issues-138-139.csv"
    link.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  async function copyCitation() {
    const sources = [...new Set(nationalHistory.filter(row => row.issue === 138 || row.issue === 139).map(row => row.url))]
    const text = [`${ui.publisher}, ${t.description}`, ...sources, window.location.href].join("\n")
    setCitation(text)
    try {
      await navigator.clipboard.writeText(text)
      setFeedback("copied")
    } catch {
      setFeedback("manual")
    }
  }

  function displayValue(row: ExplorerRow | null) {
    return row ? <a href={row.url} className="underline underline-offset-4"><bdi>{number(row.value)}</bdi></a> : ui.missing
  }

  return (
    <section className={panelClass} aria-labelledby="bulletin-comparison-title">
      <h2 id="bulletin-comparison-title" className="text-2xl font-bold">{t.title}</h2>
      <p className="mt-2">{t.description} ({ui.currency})</p>
      <div className="my-4 flex flex-wrap gap-2">
        <Button type="button" variant="outline" onClick={download}>{ui.download}</Button>
        <Button type="button" variant="outline" onClick={copyCitation}>{t.cite}</Button>
      </div>
      {feedback && <p role="status">{feedback === "copied" ? t.cited : t.manual}</p>}
      {feedback === "manual" && <textarea readOnly value={citation} aria-label={t.cite} className="w-full rounded border p-2" onFocus={event => event.currentTarget.select()} />}
      <div className="overflow-x-auto">
        <table className="w-full text-start text-sm">
          <thead>
            <tr className="border-b">
              <th scope="col" className="p-3 text-start">{ui.month}</th>
              {[138, 139].map(issue => <th scope="col" key={issue} className="p-3 text-start"><Link href={`${archive}#release-${issue}`} className="underline">{ui.issue} <bdi>{number(issue)}</bdi></Link></th>)}
              <th scope="col" className="p-3 text-start">{t.delta}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ period, left, right, delta }) => (
              <tr key={period} className="border-b">
                <th scope="row" className="p-3 text-start font-semibold">{formatPeriod(period, language)}</th>
                <td className="p-3">{displayValue(left)}</td>
                <td className="p-3">{displayValue(right)}</td>
                <td className="p-3">{delta === null ? (left && right ? t.incompatible : ui.missing) : <bdi>{number(delta)}</bdi>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}
