"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { useLanguage } from "@/contexts/LanguageContext"
import { translations } from "@/i18n/translations"

const channels = [
  { href: "https://x.com/syriadatanet", label: "X" },
  { href: "https://t.me/syriadatanet", label: "Telegram" },
  { href: "https://github.com/syriadata", label: "GitHub" },
]

export default function Home() {
  const { language } = useLanguage()
  const text = translations[language]

  return (
    <main className="container grid min-h-[65vh] place-items-center px-4 py-16 text-center">
      <div className="max-w-2xl space-y-7">
        <h1 className="text-5xl font-bold sm:text-7xl">{text.title}</h1>
        <p className="text-lg text-muted-foreground sm:text-xl">{text.description}</p>
        <div className="flex flex-wrap justify-center gap-3">
          <Button asChild size="lg"><Link href="/stats/">{text.exploreStats}</Link></Button>
          <Button asChild size="lg" variant="outline"><Link href="/guide/">{text.exploreGuide}</Link></Button>
        </div>
        <div className="flex justify-center gap-2">
          {channels.map(({ href, label }) => (
            <Button asChild key={href} variant="ghost" size="sm">
              <a href={href} aria-label={label} target="_blank" rel="noreferrer">{label}</a>
            </Button>
          ))}
        </div>
      </div>
    </main>
  )
}
