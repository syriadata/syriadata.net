import type { Metadata } from "next"
import Guide from "./guide"

export const metadata: Metadata = {
  title: "دليل بيانات سوريا | Syria Data Guide",
  description: "دليل لمصادر البيانات والأبحاث المتعلقة بسوريا",
  alternates: { canonical: "/guide/" },
}

export default function GuidePage() {
  return <Guide />
}
