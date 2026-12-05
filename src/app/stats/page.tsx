import type { Metadata } from "next"
import Explorer from "@/components/explorer/explorer"

export const metadata: Metadata = {
  title: "إحصاءات سوريا",
  description: "مؤشرات السكان والصحة والخدمات والاقتصاد في سوريا مع مصادرها وخريطة سكان المحافظات",
  alternates: { canonical: "/stats/" },
  openGraph: { url: "/stats/", title: "إحصاءات سوريا | SyriaData", locale: "ar_SY" },
}

export default function StatsPage() {
  return <Explorer catalog />
}
