"use client"

import Link from "next/link"
import { useLanguage } from "@/contexts/LanguageContext"
import { publicAssetPath } from "@/lib/utils"
import { guideFacets } from "@/lib/guide-taxonomy"
import type { GuideDataset } from "@/data/guide-datasets"
import { bulletinTables } from "@/lib/cost-explorer"
import { Download } from "@/components/explorer/controls"
import { copy } from "@/components/explorer/copy"

const text = {
  ar: { publisher: "صفحة الناشر", explore: "عرض البيانات في المستكشف", source: "المصدر الأصلي", capture: "تاريخ الحفظ", updated: "تاريخ تحديث المصدر", terms: "شروط إعادة الاستخدام", metadata: "بيانات الحفظ والبصمة الرقمية", extract: "مستخرج سوريا", original: "نسخة أصلية مؤرّخة" },
  en: { publisher: "Publisher page", explore: "View data in Explorer", source: "Original source", capture: "Captured on", updated: "Source updated on", terms: "Reuse terms", metadata: "Capture metadata and checksum", extract: "Syria extract", original: "Dated original" },
}

export default function ReleaseList({ dataset }: { dataset: GuideDataset }) {
  const { language } = useLanguage()
  const t = text[language]
  const wfp = copy[language]
  const labels = { national: wfp.nationalTrend, governorates: wfp.governorateTable, food: wfp.food, "non-food": wfp.nonFood }
  const linkStyle = "text-primary underline underline-offset-4"
  return (
    <main className="container mx-auto max-w-4xl space-y-6 px-4 py-8">
      <Link href="/guide/" className={linkStyle}>{wfp.guide}</Link>
      <h1 className="text-3xl font-bold">{dataset.title[language]}</h1>
      <p>{dataset.description[language]}</p>
      <div className="flex flex-wrap gap-4">
        <a href={dataset.publisherUrl} className={linkStyle}>{t.publisher}</a>
        {dataset.slug === "wfp-syria-market-bulletins" && <Link href="/stats/cost-of-living/?view=bulletin-comparison" className={linkStyle}>{wfp["bulletin-comparison"]}</Link>}
        {dataset.explorerHref && <Link href={dataset.explorerHref} className={linkStyle}>{t.explore}</Link>}
      </div>
      {dataset.releases.map(release => (
        <section key={release.id} id={`release-${release.id}`} aria-labelledby={`release-title-${release.id}`} className="space-y-3 rounded-lg border p-5">
          <h2 id={`release-title-${release.id}`} className="text-xl font-semibold">{release.label[language]}</h2>
          <p className="text-sm text-muted-foreground">
            {[...release.resource.map(id => guideFacets.resource[id][language]), ...release.evidence.map(id => guideFacets.evidence[id][language])].join(" · ")}
          </p>
          {release.coverage && <p><bdi dir="ltr">{release.coverage}</bdi></p>}
          {release.sourceUpdatedOn && <p>{t.updated} <bdi>{release.sourceUpdatedOn}</bdi></p>}
          {release.capturedOn && <p>{t.capture} <bdi>{release.capturedOn}</bdi></p>}
          <ul className="space-y-2">
            <li><a href={release.sourceUrl} className={linkStyle}>{t.source}</a></li>
            {release.termsUrl && <li><a href={release.termsUrl} className={linkStyle}>{t.terms}</a></li>}
            {release.provenanceUrl && <li><a href={publicAssetPath(release.provenanceUrl)} className={linkStyle}>{t.metadata}</a></li>}
            {release.files?.filter(file => file.href !== release.sourceUrl).map(file => (
              <li key={file.href}><a href={publicAssetPath(file.href)} download className={linkStyle}>{file.label[language]}</a>
                <span className="ms-2 text-sm text-muted-foreground">{t[file.kind]}</span>
              </li>
            ))}
            {release.bulletinIssue !== undefined && bulletinTables(release.bulletinIssue).filter(table => table.rows.length).map(table => (
              <li key={table.id} className="flex flex-wrap items-center gap-3">
                <Download rows={table.rows} filename={`wfp-${release.id}-${table.id}`} label={`${wfp.download} · ${labels[table.id]}`} />
                <a href={table.rows[0].url} className={linkStyle}>{wfp.openPdf} · {wfp.page} <bdi>{table.rows[0].page}</bdi></a>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </main>
  )
}
