import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { guideDatasets } from "@/data/guide-datasets"
import ReleaseList from "./release-list"

type Props = { params: Promise<{ slug: string }> }

export const dynamicParams = false

export function generateStaticParams() {
  return guideDatasets.map(({ slug }) => ({ slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const dataset = guideDatasets.find(item => item.slug === slug)
  if (!dataset) notFound()
  return { title: dataset.title.ar, description: dataset.description.ar, alternates: { canonical: `/guide/datasets/${slug}/` } }
}

export default async function DatasetPage({ params }: Props) {
  const { slug } = await params
  const dataset = guideDatasets.find(item => item.slug === slug)
  if (!dataset) notFound()
  return <ReleaseList dataset={dataset} />
}
