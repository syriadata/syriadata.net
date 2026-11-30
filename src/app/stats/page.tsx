import type { Metadata } from "next"
import Statistics from "./statistics"

export const metadata: Metadata = {
  title: "إحصاءات سكان سوريا",
  description: "خريطة تقديرات سكان المحافظات السورية ومقارنة تقديرات عدد سكان سوريا عبر الزمن",
  alternates: { canonical: "/stats/" },
  openGraph: { url: "/stats/", title: "إحصاءات سكان سوريا | SyriaData", locale: "ar_SY" },
}

export default function StatsPage() {
  return <Statistics />
}
