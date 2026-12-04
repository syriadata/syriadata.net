"use client"

import Link from "next/link"
import Image from "next/image"
import { usePathname } from "next/navigation"
import { Button } from "@/components/ui/button"
import { useLanguage } from "@/contexts/LanguageContext"
import { publicAssetPath } from "@/lib/utils"

const pages = [
  { href: "/", en: "Explorer", ar: "المستكشف" },
  { href: "/guide/", en: "Data guide", ar: "دليل البيانات" },
  { href: "/stats/", en: "Statistics", ar: "الإحصاءات" },
]

export default function SiteHeader() {
  const { language, setLanguage } = useLanguage()
  const pathname = usePathname()
  const switchLanguage = language === "en" ? "ar" : "en"

  return (
    <header className="border-b bg-background">
      <div className="container flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-3">
        <Link href="/" className="inline-flex items-center">
          <Image src={publicAssetPath("/logo-black.png")} alt={language === "ar" ? "بيانات سوريا" : "SyriaData"} width={82} height={42} className="h-auto" />
        </Link>
        <nav aria-label={language === "ar" ? "القائمة الرئيسية" : "Main navigation"} className="flex items-center gap-3 text-sm sm:gap-6">
          {pages.map(page => (
            <Link
              key={page.href}
              href={page.href}
              aria-current={(pathname.replace(/\/$/, "") === page.href.slice(0, -1) || (page.href === "/" && pathname.startsWith("/stats/cost-of-living"))) ? "page" : undefined}
              className="py-2 hover:underline aria-[current=page]:font-bold"
            >
              {page[language]}
            </Link>
          ))}
          <Button onClick={() => setLanguage(switchLanguage)} variant="outline" size="sm" lang={switchLanguage}>
            {language === "ar" ? "English" : "العربية"}
          </Button>
        </nav>
      </div>
    </header>
  )
}
