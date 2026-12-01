"use client"

import Link from "next/link"
import { useState } from "react"
import { useLanguage } from "@/contexts/LanguageContext"
import { indicators } from "@/data/indicators"
import { indicatorTitles } from "@/data/indicator-titles.mjs"
import basket from "@/data/syria-cost-of-living-wfp.json"
import { formatPeriod, indicatorLocale } from "@/lib/indicator-export"
import { resolveView } from "@/lib/indicator-view"
import map from "../../../../public/data/syria-governorate-population-landscan2025.json"
import IndicatorChart from "../[slug]/indicator-chart"

const labels = {
  ar: {
    back: "كل الإحصاءات",
    question: "كم تحتاج أسرة من خمسة أفراد لتغطية احتياجاتها الأساسية شهرياً؟",
    month: "شهر الرصد",
    national: "المتوسط على مستوى سوريا",
    currency: { new_syp: "ليرة سورية جديدة" },
    basket: "سلة الحد الأدنى للإنفاق",
    definition: "تقدّر السلة تكلفة تلبية الاحتياجات الأساسية، بما فيها الغذاء والمرافق وغيرها من السلع والخدمات.",
    region: "المحافظة",
    cost: "تكلفة السلة",
    comparison: "تكلفة السلة حسب المحافظة",
    publisher: "برنامج الأغذية العالمي، استناداً إلى بيانات مجموعة العمل النقدي في دمشق",
    bulletin: "نشرة أسعار السوق، العدد",
    guide: "برنامج الأغذية العالمي في دليل البيانات",
    cpi: "التضخّم السنوي في أسعار المستهلك",
    cpiDescription: "التغيّر السنوي في أسعار سلّة استهلاكية، كنسبة مئوية. المصدر هو صندوق النقد الدولي عبر مؤشرات التنمية العالمية للبنك الدولي.",
    cpiLink: "استكشف بيانات التضخّم ومصادرها",
    discrepancy: "قيمة القنيطرة لشهر تموز مأخوذة من جدول المحافظات. يورد النصّ المصاحب للجدول قيمة حزيران.",
  },
  en: {
    back: "All statistics",
    question: "How much does a household of five need for essentials each month?",
    month: "Reporting month",
    national: "National average",
    currency: { new_syp: "new Syrian pounds" },
    basket: "Minimum Expenditure Basket",
    definition: "The basket estimates the cost of essentials, including food, utilities, and other goods and services.",
    region: "Governorate",
    cost: "Basket cost",
    comparison: "Basket cost by governorate",
    publisher: "World Food Programme, using Damascus Cash Working Group data",
    bulletin: "Market Price Bulletin, issue",
    guide: "World Food Programme in the data guide",
    cpi: "Annual consumer price inflation",
    cpiDescription: "Annual percentage change in the cost of a consumer basket. IMF data via the World Bank’s World Development Indicators.",
    cpiLink: "Explore inflation data and sources",
    discrepancy: "The July Quneitra figure comes from the governorate table. The accompanying text gives the June figure.",
  },
}

const inflation = resolveView(indicators.find(item => item.slug === "inflation")!, null, null)
const governorates = new Map(map.governorates.map(({ code, name }) => [code, name]))

export default function CostOfLiving({ guideHref }: { guideHref?: string }) {
  const { language } = useLanguage()
  const t = labels[language]
  const [period, setPeriod] = useState(basket.months.at(-1)!.period)
  const month = basket.months.find(item => item.period === period)!
  const currency = t.currency[month.denomination as keyof typeof t.currency]
  const formatMonth = (value: string) => formatPeriod(value, language)
  const number = new Intl.NumberFormat(indicatorLocale(language), { maximumFractionDigits: 2 })
  const values = Object.entries(month.values).sort((a, b) => b[1] - a[1])
  const highest = values[0][1]
  const source = `${t.bulletin} ${number.format(month.issue)}`

  return (
    <main className="container mx-auto max-w-5xl space-y-6 px-4 py-8 sm:py-12">
      <Link href="/stats/" className="text-sm font-semibold text-[#03695d] underline underline-offset-4">{t.back}</Link>
      <header className="space-y-3">
        <h1 className="text-3xl font-bold leading-tight sm:text-5xl">{indicatorTitles["cost-of-living"][language]}</h1>
        <p className="max-w-3xl text-lg">{t.question}</p>
      </header>

      <section aria-labelledby="basket-title" className="space-y-5 rounded-xl border bg-card p-4 sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-xl space-y-1">
            <h2 id="basket-title" className="text-2xl font-bold">{t.basket}</h2>
            <p className="text-sm text-muted-foreground">{t.definition}</p>
          </div>
          <label className="grid gap-1 text-sm font-semibold">
            {t.month}
            <select value={period} onChange={event => setPeriod(event.target.value)} className="rounded-md border bg-background px-3 py-2 font-normal">
              {[...basket.months].reverse().map(item => <option key={item.period} value={item.period}>{formatMonth(item.period)}</option>)}
            </select>
          </label>
        </div>

        <div className="rounded-lg bg-[#edf6f2] p-4 sm:p-6" aria-live="polite">
          <p className="text-sm font-semibold text-[#225c51]">{t.national} · {formatMonth(period)}</p>
          <p className="mt-1 flex flex-wrap items-baseline gap-x-2">
            <bdi className="text-4xl font-bold tabular-nums sm:text-5xl">{number.format(month.national)}</bdi>
            <span className="font-medium">{currency}</span>
          </p>
          <p className="mt-2 text-sm text-muted-foreground">{t.publisher} · <a href={month.url} className="underline underline-offset-4">{source}</a></p>
        </div>

        <table className="w-full table-fixed text-start text-sm">
          <caption className="pb-3 text-start">
            <span className="block text-lg font-bold">{t.comparison}</span>
            <span className="text-muted-foreground">{formatMonth(period)} · {currency} · <a href={month.url} className="underline underline-offset-4">{source}</a></span>
          </caption>
          <thead><tr className="border-b">
            <th scope="col" className="w-5/12 pb-2 text-start sm:w-1/3">{t.region}</th>
            <th scope="col" className="pb-2 text-end">{t.cost}</th>
          </tr></thead>
          <tbody>
            {values.map(([code, value]) => (
              <tr key={code} className="border-b">
                <th scope="row" className="py-2 pe-2 text-start font-medium">{governorates.get(code)?.[language] ?? code}</th>
                <td className="py-2">
                  <div className="flex items-center gap-2 sm:gap-4">
                    <div aria-hidden="true" className="h-2 min-w-0 flex-1 rounded-full bg-[#edf6f2]">
                      <div className="h-full rounded-full bg-[#398376]" style={{ width: `${value / highest * 100}%` }} />
                    </div>
                    <bdi className="min-w-[7ch] text-end tabular-nums">{number.format(value)}</bdi>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {month.issue === 139 && <p className="text-sm text-muted-foreground">{t.discrepancy}</p>}
        {guideHref && <Link href={guideHref} className="inline-block text-sm font-semibold text-[#03695d] underline underline-offset-4">{t.guide}</Link>}
      </section>

      <section aria-labelledby="cost-cpi-title" className="space-y-3 rounded-xl border bg-card p-4 sm:p-7">
        <h2 id="cost-cpi-title" className="text-2xl font-bold">{t.cpi}</h2>
        <p id="cost-cpi-description" className="text-sm text-muted-foreground">{t.cpiDescription}</p>
        <IndicatorChart view={inflation} titleId="cost-cpi-title" descriptionId="cost-cpi-description"
          valueLabel={value => `${number.format(value)}%`} periodLabel={formatMonth} />
        <Link href="/stats/inflation/" className="text-sm font-semibold text-[#03695d] underline underline-offset-4">{t.cpiLink}</Link>
      </section>
    </main>
  )
}
