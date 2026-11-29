"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { useLanguage } from "@/contexts/LanguageContext"

export default function NotFound() {
  const { language } = useLanguage()
  return (
    <main className="container space-y-5 px-4 py-16 text-center">
      <h1 className="text-3xl font-bold">{language === "ar" ? "الصفحة غير موجودة" : "Page not found"}</h1>
      <Button asChild><Link href="/">{language === "ar" ? "العودة إلى الرئيسية" : "Back to home"}</Link></Button>
    </main>
  )
}
