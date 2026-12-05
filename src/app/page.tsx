import type { Metadata } from "next"
import Explorer from "@/components/explorer/explorer"

export const metadata: Metadata = {
  title: "مستكشف بيانات سوريا",
  description: "استكشف الأسعار ومؤشرات السكان والصحة والخدمات في سوريا. قارن المحافظات والمصادر ونزّل البيانات.",
  alternates: { canonical: "/" },
}

export default function Home() {
  return <Explorer home />
}
