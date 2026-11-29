import type { Metadata } from "next"
import Statistics from "./statistics"

export const metadata: Metadata = {
  title: "إحصاءات سكان سوريا",
  description: "مقارنة تقديرات عدد سكان سوريا عبر الزمن من الأمم المتحدة ومكتب الإحصاء الأميركي",
  alternates: { canonical: "/stats/" },
  openGraph: { url: "/stats/", title: "إحصاءات سكان سوريا | SyriaData", locale: "ar_SY" },
}

export default function StatsPage() {
  return <Statistics />
}
