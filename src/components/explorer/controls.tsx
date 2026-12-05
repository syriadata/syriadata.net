import Link from "next/link"
import { guideDatasetHref } from "@/data/guide-datasets"
import { ArrowDownToLine, ExternalLink } from "lucide-react"
import type { ReactNode } from "react"
import { Button } from "@/components/ui/button"
import { explorerCsv, type ExplorerRow, type ExplorerSort } from "@/lib/cost-explorer"

export const selectClass = "min-h-10 w-full rounded-md border border-[#cbdcd5] bg-white px-3 py-2 text-sm text-[#173c32] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#176452]"
export const panelClass = "min-w-0 rounded-xl border border-[#d9e7e1] bg-white p-4 shadow-sm sm:p-6"

export function Select({ label, value, onChange, children }: {
  label: string
  value: string
  onChange: (value: string) => void
  children: ReactNode
}) {
  return (
    <label className="grid min-w-0 gap-1.5 text-sm font-semibold text-[#30564a]">
      {label}
      <select value={value} onChange={event => onChange(event.target.value)} className={selectClass}>{children}</select>
    </label>
  )
}

export function Download({ rows, filename, label, context }: { rows: ExplorerRow[]; filename: string; label: string; context?: string }) {
  function download() {
    const url = URL.createObjectURL(new Blob([explorerCsv(rows)], { type: "text/csv;charset=utf-8" }))
    const link = document.createElement("a")
    link.href = url
    link.download = `${filename}.csv`
    link.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
  return (
    <Button variant="outline" size="sm" onClick={download} aria-label={context ? `${label} · ${context}` : undefined} disabled={!rows.length} className="shrink-0 border-[#cbdcd5] bg-white text-[#174c3e]">
      <ArrowDownToLine aria-hidden="true" />{label}
    </Button>
  )
}

export function SourceLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 font-medium text-[#176452] underline underline-offset-4">
      {children}<ExternalLink aria-hidden="true" className="size-3 shrink-0" />
    </a>
  )
}

export function BulletinGuideLink({ issue, children }: { issue: number; children: ReactNode }) {
  return <Link href={guideDatasetHref("wfp-syria-market-bulletins", String(issue))} className="block font-medium text-[#176452] underline underline-offset-4">{children}</Link>
}

export function sortObservations<T extends { value: number; change: number | null }>(rows: T[], sort: ExplorerSort, label: (row: T) => string, language: string) {
  return [...rows].sort((a, b) => {
    if (sort === "highest") return b.value - a.value
    if (sort === "lowest") return a.value - b.value
    if (sort === "name") return label(a).localeCompare(label(b), language)
    if (a.change === null) return b.change === null ? 0 : 1
    if (b.change === null) return -1
    return b.change - a.change
  })
}
