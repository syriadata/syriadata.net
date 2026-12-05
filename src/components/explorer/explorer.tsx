"use client"

import Link from "next/link"
import { useEffect, useState, useSyncExternalStore } from "react"
import { ArrowUpRight, ChartNoAxesCombined, FileText, Link2, LineChart, ShoppingBasket } from "lucide-react"
import Statistics from "@/app/stats/statistics"
import { readExplorerLocation } from "@/data/explorer-subjects"
import { Button } from "@/components/ui/button"
import { indicators } from "@/data/indicators"
import { useLanguage } from "@/contexts/LanguageContext"
import { basketPeriods, explorerQuery, readExplorerState, retailPeriods, type ExplorerState } from "@/lib/cost-explorer"
import { formatPeriod } from "@/lib/indicator-export"
import BulletinComparison from "./bulletin-comparison"
import BasketPanel from "./basket-panel"
import { selectClass } from "./controls"
import { copy } from "./copy"
import IndicatorPanel from "./indicator-panel"
import RetailPanel from "./retail-panel"
import SourcePanel from "./source-panel"

const views = [
  { id: "basket", icon: ChartNoAxesCombined },
  { id: "indicators", icon: LineChart },
  { id: "retail", icon: ShoppingBasket },
  { id: "bulletin-comparison", icon: FileText },
] as const
const selectionEvent = "syriadataexplorerselection"
const currentUrl = () => window.location.href
const initialUrl = () => ""

function subscribeToUrl(refresh: () => void) {
  window.addEventListener("popstate", refresh)
  window.addEventListener("hashchange", refresh)
  window.addEventListener(selectionEvent, refresh)
  return () => {
    window.removeEventListener("popstate", refresh)
    window.removeEventListener("hashchange", refresh)
    window.removeEventListener(selectionEvent, refresh)
  }
}

function explorerUrl(location: string, state: ExplorerState) {
  const url = new URL(location)
  for (const [key, value] of Object.entries(state)) {
    if (value) url.searchParams.set(key, value)
    else url.searchParams.delete(key)
  }
  return url
}

export default function Explorer({ guideHref = "/guide/", home = false, catalog = home }: { guideHref?: string; home?: boolean; catalog?: boolean }) {
  const { language } = useLanguage()
  const t = copy[language]
  const location = useSyncExternalStore(subscribeToUrl, currentUrl, initialUrl)
  const url = location ? new URL(location) : null
  const search = url?.searchParams ?? new URLSearchParams()
  const browse = readExplorerLocation(search, url?.hash ?? "")
  const isBrowsing = catalog && browse.mode === "browse"
  const state = readExplorerState(search)
  const indicator = indicators.find(item => item.slug === search.get("indicator")) ?? indicators[0]
  const [feedback, setFeedback] = useState<{ location: string; copied: boolean; href: string } | null>(null)
  const share = feedback?.location === location ? feedback : null

  useEffect(() => {
    if (isBrowsing && browse.target) document.getElementById(browse.target)?.scrollIntoView()
  }, [browse.target, isBrowsing])

  function selectSubject(subject: string | null) {
    const next = new URL(currentUrl())
    next.hash = ""
    if (subject) next.searchParams.set("topic", subject)
    else next.searchParams.delete("topic")
    window.history.pushState(null, "", next)
    window.dispatchEvent(new Event(selectionEvent))
  }

  function update(selection: Partial<ExplorerState>) {
    const previous = currentUrl()
    const next = readExplorerState(explorerQuery({ ...state, ...selection }))
    const url = explorerUrl(previous, next)
    if (url.href === previous) return
    if (next.view === state.view) window.history.replaceState(null, "", url)
    else window.history.pushState(null, "", url)
    setFeedback(null)
    window.dispatchEvent(new Event(selectionEvent))
  }

  function selectIndicator(slug: string) {
    if (slug === indicator.slug) return
    const url = new URL(currentUrl())
    url.searchParams.set("indicator", slug)
    url.searchParams.delete("indicator-period")
    url.searchParams.delete("source")
    window.history.pushState(null, "", url)
    window.dispatchEvent(new Event(selectionEvent))
  }

  async function copyLink() {
    const url = explorerUrl(currentUrl(), state)
    try {
      await navigator.clipboard.writeText(url.href)
      setFeedback({ location, copied: true, href: url.href })
    } catch {
      setFeedback({ location, copied: false, href: url.href })
    }
  }

  const coverage = state.view === "retail" ? retailPeriods : basketPeriods
  const from = formatPeriod(coverage[0], language, true)
  const to = formatPeriod(coverage.at(-1)!, language, true)

  return (
    <main className="min-h-screen bg-[#f4f8f5] text-[#173c32]">
      <div className="mx-auto max-w-[1320px] px-4 pb-10 pt-5 sm:px-7 sm:pt-8 lg:px-11">
        <header className="relative isolate flex flex-wrap items-end justify-between gap-5 overflow-hidden rounded-2xl bg-[#103d33] px-5 py-7 text-white sm:px-9 sm:py-10">
          <div aria-hidden="true" className="pointer-events-none absolute -end-24 -top-32 -z-10 size-96 rounded-full border-[34px] border-white/[0.04] ring-[32px] ring-white/[0.035]" />
          <div>
            <h1 className="text-[2.1rem] font-bold leading-tight tracking-tight sm:text-5xl">{t.title}</h1>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#d3e8de] sm:text-base">{t.intro}</p>
          </div>
          {!isBrowsing && (state.view === "basket" || state.view === "retail") && (
            <div className="rounded-lg border border-[#54796d] bg-white/[0.06] px-4 py-2.5 text-sm">
              <div className="font-medium text-[#c5dfd3]">{state.view === "retail" ? t.retailCoverage : t.nationalCoverage}</div>
              <bdi className="mt-1 block font-semibold">{from} – {to}</bdi>
            </div>
          )}
        </header>

        {isBrowsing ? <Statistics subject={browse.subject} target={browse.target} onSubject={selectSubject} /> : <>
        <div className="my-4 flex flex-wrap items-center justify-between gap-3 sm:my-5">
          <nav aria-label={t.views} className="grid max-w-full grid-cols-2 gap-1 rounded-xl sm:flex sm:flex-wrap border border-[#d9e7e1] bg-white p-1 shadow-sm">
            {views.map(({ id, icon: Icon }) => (
              <button type="button" key={id} aria-pressed={id === state.view} onClick={() => { if (id !== state.view) update({ view: id, sort: "highest" }) }}
                className={`inline-flex min-h-10 items-center gap-1.5 rounded-lg px-2.5 py-2 text-sm font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#176452] sm:gap-2 sm:px-4 ${id === state.view ? "bg-[#176452] text-white" : "text-[#30564a] hover:bg-[#edf6f1]"}`}>
                <Icon className="size-4 shrink-0" aria-hidden="true" />{t[id]}
              </button>
            ))}
          </nav>
          {state.view !== "indicators" && <Button variant="outline" size="sm" onClick={copyLink} className="border-[#cbdcd5] bg-white text-[#174c3e]">
            <Link2 aria-hidden="true" />{t.share}
          </Button>}
        </div>
        {share && (
          <div className="mb-4 space-y-2 rounded-lg bg-[#edf6f1] p-3 text-sm text-[#30564a]">
            <p role="status">{share.copied ? t.copied : t.copyManually}</p>
            {!share.copied && <input readOnly dir="ltr" aria-label={t.share} value={share.href} onFocus={event => event.currentTarget.select()} className={selectClass} />}
          </div>
        )}

        {state.view === "basket" && <BasketPanel language={language} state={state} onChange={update} />}
        {state.view === "indicators" && <IndicatorPanel language={language} indicator={indicator} onIndicator={selectIndicator} />}
        {state.view === "retail" && <RetailPanel language={language} state={state} onChange={update} />}
        {state.view === "sources" && <SourcePanel language={language} />}
        {state.view === "bulletin-comparison" && <BulletinComparison language={language} />}

        </>}
        <footer className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#d9e7e1] pt-4 text-sm text-[#30564a]">
          <nav className="flex flex-wrap gap-4" aria-label={t.views}>
            {!isBrowsing && <Link href="/" className="font-semibold underline underline-offset-4">{t.title}</Link>}
            <Link href={guideHref} className="font-semibold underline underline-offset-4">{t.guide}</Link>
          </nav>
          {home && (
            <div className="flex flex-wrap gap-3">
              {[{ href: "https://x.com/syriadatanet", label: "X" }, { href: "https://t.me/syriadatanet", label: "Telegram" }, { href: "https://github.com/syriadata", label: "GitHub" }].map(({ href, label }) => (
                <a key={href} href={href} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 hover:underline">
                  {label}<ArrowUpRight aria-hidden="true" className="size-3" />
                </a>
              ))}
            </div>
          )}
        </footer>
      </div>
    </main>
  )
}
