import type { Metadata } from "next"
import Explorer from "@/components/explorer/explorer"

export const metadata: Metadata = {
  title: "مستكشف بيانات سوريا",
  description: "استكشف تكلفة المعيشة وأسعار السلع في سوريا. قارن المحافظات واطّلع على المصادر ونزّل البيانات.",
  alternates: { canonical: "/" },
}

export default function Home() {
  return <Explorer home />
}
