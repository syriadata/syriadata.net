export const subjectDomains = [
  { id: "1", ar: "السكان والمجتمع", en: "Population and society" },
  { id: "2", ar: "الاقتصاد", en: "Economy" },
  { id: "3", ar: "البيئة", en: "Environment" },
  { id: "4", ar: "الحوكمة", en: "Governance" },
  { id: "5", ar: "مواضيع مشتركة", en: "Cross-cutting topics" },
]

export const explorerSubtopics = [
  { id: "101", ar: "السكان", en: "Population" },
  { id: "105", ar: "الصحة", en: "Health" },
  { id: "20302", ar: "الطاقة", en: "Energy" },
  { id: "205", ar: "الأسعار", en: "Prices" },
  { id: "505", ar: "ظروف المعيشة والفقر", en: "Living conditions and poverty" },
  { id: "507", ar: "الإحصاءات الإقليمية والمحلية", en: "Regional and small-area statistics" },
]

const subjects: Record<string, readonly string[]> = {
  population: ["101"], "fertility-rate": ["101"],
  "life-expectancy": ["105"], "infant-mortality": ["105"], "under-five-mortality": ["105"],
  "electricity-access": ["20302"], "basic-drinking-water": ["505"],
  inflation: ["205"], "cost-of-living": ["205"], "retail-prices": ["205"],
  governorates: ["101", "507"],
}

export function explorerSubjectCodes(slug: string): readonly string[] {
  return subjects[slug] ?? []
}

export function filterExplorerItems<T extends { slug: string }>(items: readonly T[], code: string | null): T[] {
  return items.filter(item => !code || explorerSubjectCodes(item.slug).some(subject =>
    code.length === 1 ? subject.startsWith(code) : subject === code,
  ))
}

const tools = ["basket", "retail", "sources", "indicators", "bulletin-comparison"]
const legacyTargets: Record<string, string> = {
  "#governorates": "governorates", "#population-history": "population-history",
  "#demographics": "demographics", "#services": "services", "#economy": "economy",
}

export function readExplorerLocation(params: URLSearchParams, hash: string): { mode: "browse" | "tool"; subject: string | null; target: string | null } {
  const view = params.get("view")
  const topic = params.get("topic")
  const subject = [...subjectDomains, ...explorerSubtopics].find(item => item.id === topic)?.id ?? null
  return { mode: view && tools.includes(view) ? "tool" : "browse", subject, target: legacyTargets[hash] ?? null }
}
