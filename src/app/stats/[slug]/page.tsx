import type { Metadata } from "next"
import { notFound } from "next/navigation"
import catalog from "@/data/guide-sources.json"
import { indicatorSourceLink } from "@/data/indicator-guide-links"
import { indicators } from "@/data/indicators"
import IndicatorDetail from "./indicator-detail"

type PageProps = { params: Promise<{ slug: string }> }

export const dynamicParams = false

export function generateStaticParams() {
  return indicators.map(({ slug }) => ({ slug }))
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  const indicator = indicators.find(item => item.slug === slug)
  if (!indicator) notFound()
  return {
    title: indicator.question.ar,
    description: indicator.definition.ar,
    alternates: { canonical: `/stats/${slug}/` },
    openGraph: { title: indicator.question.ar, description: indicator.definition.ar, locale: "ar_SY", alternateLocale: ["en"] },
  }
}

export default async function IndicatorPage({ params }: PageProps) {
  const { slug } = await params
  const indicator = indicators.find(item => item.slug === slug)
  if (!indicator) notFound()
  const guideLinks = Object.fromEntries(indicator.series.map(series =>
    [series.id, indicatorSourceLink(series.id, series.sourceUrl, catalog, indicator.slug)]))
  return <IndicatorDetail indicator={indicator} guideLinks={guideLinks} />
}
