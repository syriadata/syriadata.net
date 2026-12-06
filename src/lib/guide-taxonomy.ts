import classifications from "../data/guide-classifications.json" with { type: "json" }

type Label = { ar: string; en: string }
export const guideFacets = {
  resource: {
    datasets: { ar: "مجموعات بيانات", en: "Datasets" },
    indicators: { ar: "مؤشرات وجداول إحصائية", en: "Indicators and statistical tables" },
    reports: { ar: "تقارير وتحليلات", en: "Reports and analysis" },
    investigations: { ar: "تحقيقات وتوثيق", en: "Investigations and documentation" },
    records: { ar: "وثائق وسجلات أصلية", en: "Primary documents and records" },
    interactive: { ar: "خرائط ولوحات تفاعلية", en: "Interactive maps and dashboards" },
  },
  subject: {
    "101": { ar: "السكان", en: "Population" },
    "102": { ar: "الهجرة والنزوح", en: "Migration and displacement" },
    "103": { ar: "العمل", en: "Labour" },
    "104": { ar: "التعليم", en: "Education" },
    "105": { ar: "الصحة", en: "Health" },
    "201": { ar: "الاقتصاد الكلي", en: "Macroeconomics" },
    "204": { ar: "التجارة الدولية", en: "International trade" },
    "205": { ar: "الأسعار", en: "Prices" },
    "301": { ar: "الظروف البيئية", en: "Environmental conditions" },
    "304": { ar: "الكوارث", en: "Disasters" },
    "402": { ar: "المشاركة والشأن العام", en: "Participation and public affairs" },
    "408": { ar: "السلامة والأمن", en: "Safety and security" },
    "502": { ar: "حقوق الإنسان", en: "Human rights" },
    "507": { ar: "الإحصاءات الإقليمية والمحلية", en: "Regional and small-area statistics" },
    "511": { ar: "الأمن الغذائي والتغذية", en: "Food security and nutrition" },
    boundaries: { ar: "الحدود الإدارية", en: "Administrative boundaries" },
    history: { ar: "التاريخ والذاكرة", en: "History and memory" },
    humanitarian: { ar: "الاستجابة الإنسانية", en: "Humanitarian response" },
  },
  evidence: {
    quantitative: { ar: "أدلة كمية", en: "Quantitative evidence" },
    qualitative: { ar: "مواد نوعية", en: "Qualitative material" },
  },
  access: {
    web: { ar: "عرض على الويب", en: "Web viewing" },
    download: { ar: "تنزيل عام", en: "Public download" },
    api: { ar: "واجهة برمجة تطبيقات", en: "API" },
    registration: { ar: "يتطلّب تسجيل حساب", en: "Registration required" },
    subscription: { ar: "يتطلّب اشتراكاً", en: "Subscription required" },
  },
} satisfies Record<string, Record<string, Label>>

type Facet = keyof typeof guideFacets
export type GuideFilters = Record<Facet, string[]>
type Classification = GuideFilters & {
  role: "publisher" | "catalog" | "archive"
  href?: string
  title?: Label
  description?: Label
  group?: string
  accessNote?: Label
  related?: Label & { url: string }
}

const records = Object.entries(classifications).map(([url, classification]) => ({
  url, classification: classification as Classification,
}))
const byUrl = new Map(records.map(record => [normalizeUrl(record.url), record]))
for (const record of records) {
  const alternate = record.classification.href
  if (alternate && !byUrl.has(normalizeUrl(alternate))) byUrl.set(normalizeUrl(alternate), record)
}

function normalizeUrl(url: string) {
  return url.trim().replace(/\/$/, "")
}

export function guideCatalogUrl(url: string): string {
  return byUrl.get(normalizeUrl(url))?.url ?? url
}

export function guideClassification(url: string): Classification | undefined {
  return byUrl.get(normalizeUrl(url))?.classification
}

export function guideFacetLabel(facet: Facet, key: string): Label | undefined {
  const values: Record<string, Label> = guideFacets[facet]
  return values[key]
}

export function matchesGuideFilters(url: string, filters: GuideFilters): boolean {
  const source = guideClassification(url)
  return (Object.keys(filters) as Facet[]).every(facet => {
    const selected = filters[facet]
    const values = source?.[facet] ?? []
    if (!selected.length) return true
    if (facet === "evidence") return selected.every(value => values.includes(value))
    return selected.some(value => values.includes(value))
  })
}

export function guideSourceGroups<T extends { url: string }>(sources: readonly T[]) {
  const groups = new Map<string, { key: string; members: T[] }>()
  for (const source of sources) {
    const original = guideCatalogUrl(source.url)
    const key = guideClassification(source.url)?.group ?? original
    const group = groups.get(key)
    if (group) {
      if (!group.members.some(member => guideCatalogUrl(member.url) === original)) group.members.push(source)
    }
    else groups.set(key, { key, members: [source] })
  }
  return [...groups.values()]
}
