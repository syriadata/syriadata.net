import type { BilingualText, GuideDataset } from "../data/guide-datasets"

function normalize(value: string) {
  return value.toLowerCase().replace(/[\u0610-\u061a\u0640\u064b-\u065f\u0670]/g, "")
}

export function matchesGuideQuery(source: { title: BilingualText; description: BilingualText }, datasets: GuideDataset[], query: string, aliases: string[] = []) {
  const tokens = normalize(query.trim()).split(/\s+/).filter(Boolean)
  const fields = [source.title, source.description, ...datasets.flatMap(dataset => [
    dataset.title, dataset.description, ...dataset.releases.map(release => release.label),
  ])]
  const metadata = datasets.flatMap(dataset => [
    ...(dataset.aliases ?? []), ...dataset.releases.flatMap(release => [
      release.id, release.capturedOn ?? "", release.sourceUpdatedOn ?? "", release.coverage ?? "",
    ]),
  ])
  const text = normalize([...fields.map(field => `${field.ar} ${field.en}`), ...metadata, ...aliases].join(" "))
  return tokens.every(token => text.includes(token))
}
