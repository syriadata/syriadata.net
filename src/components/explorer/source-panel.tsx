import { FileText } from "lucide-react"
import { basketRows, bulletins, nationalHistory, retailRows } from "@/lib/cost-explorer"
import { formatPeriod, indicatorNumberFormatter } from "@/lib/indicator-export"
import type { Language } from "@/lib/indicator-view"
import { copy } from "./copy"
import { Download, panelClass, SourceLink } from "./controls"

export default function SourcePanel({ language }: { language: Language }) {
  const t = copy[language]
  const number = indicatorNumberFormatter(language)
  return (
    <section aria-labelledby="archive-title" className={panelClass}>
      <h2 id="archive-title" className="text-2xl font-bold tracking-tight text-[#103c31] sm:text-3xl">{t.archiveTitle}</h2>
      <p className="mt-1 max-w-2xl text-sm text-[#526e66]">{t.archiveDescription}</p>
      <div className="mt-5 grid gap-4 lg:grid-cols-2">
        {[...bulletins].reverse().map(release => {
          const tables = [
            { id: "national", label: t.nationalTrend, rows: nationalHistory.filter(row => row.issue === release.issue) },
            { id: "governorates", label: t.governorateTable, rows: basketRows.filter(row => row.issue === release.issue && row.area !== "national") },
            { id: "food", label: `${t.retail} · ${t.food}`, rows: retailRows.filter(row => row.issue === release.issue && row.table === "Annex 1") },
            { id: "non-food", label: `${t.retail} · ${t.nonFood}`, rows: retailRows.filter(row => row.issue === release.issue && row.table === "Annex 2") },
          ]
          return (
            <article key={release.issue} className="min-w-0 rounded-lg border border-[#d9e7e1] bg-[#f6faf7] p-4">
              <header className="flex items-start gap-3">
                <span aria-hidden="true" className="rounded-md bg-[#e1f1e7] p-2 text-[#176452]"><FileText className="size-5" /></span>
                <div>
                  <h3 className="font-bold text-[#103c31]">{t.bulletin} · {t.issue} {number(release.issue)}</h3>
                  <p className="mt-1 text-sm text-[#526e66]">{formatPeriod(release.period, language)} · {t.publisher}</p>
                </div>
              </header>
              <ul className="mt-4 divide-y divide-[#dfeae3]">
                {tables.map(table => table.rows.length > 0 && (
                  <li key={table.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                    <div className="space-y-1 text-sm">
                      <div className="font-semibold text-[#30564a]">{table.label}</div>
                      <SourceLink href={table.rows[0].url}>{t.openPdf} · {t.page} {number(table.rows[0].page)}</SourceLink>
                    </div>
                    <Download rows={table.rows} filename={`wfp-${release.issue}-${table.id}`} label={t.download} context={`${t.issue} ${number(release.issue)} · ${table.label}`} />
                  </li>
                ))}
              </ul>
            </article>
          )
        })}
      </div>
      <div className="mt-5 space-y-2 border-t border-[#e1ebe6] pt-4 text-sm text-[#526e66]">
        <p>{t.sourceNote}</p>
        <SourceLink href="https://cdn.wfp.org/legal/terms/">{t.terms}</SourceLink>
      </div>
    </section>
  )
}
