import type { Metadata } from "next"
import catalog from "@/data/guide-sources.json"
import { indicatorSourceLink } from "@/data/indicator-guide-links"
import { indicatorTitles } from "@/data/indicator-titles.mjs"
import Explorer from "@/components/explorer/explorer"

export const metadata: Metadata = {
  title: indicatorTitles["cost-of-living"].ar,
  description: "تكلفة سلة الحد الأدنى للإنفاق لأسرة من خمسة أفراد في سوريا حسب الشهر والمحافظة.",
  alternates: { canonical: "/stats/cost-of-living/" },
}

export default function CostOfLivingPage() {
  const guideLink = indicatorSourceLink("wfp", "https://www.wfp.org/countries/syrian-arab-republic", catalog)
  return <Explorer guideHref={guideLink.inGuide ? guideLink.href : undefined} />
}
