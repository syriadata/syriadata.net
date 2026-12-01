import { indicatorTitles } from "./indicator-titles.mjs"
import type { Indicator, IndicatorSeries } from "@/lib/indicator-view"
import un from "../../public/data/syria-demographics-wpp2024.json"
import idb from "../../public/data/syria-population-idb2026.json"
import wdi from "../../public/data/syria-inflation-wdi-2026-11-11.json"

type UnMeasure = "population" | "total_fertility_births_per_woman" | "life_expectancy_at_birth_years"

function unSeries(measure: UnMeasure): IndicatorSeries {
  return {
    id: "un",
    publisher: { ar: "شعبة السكان بالأمم المتحدة", en: "United Nations Population Division" },
    release: { ar: "التوقعات السكانية في العالم ٢٠٢٤", en: "World Population Prospects 2024" },
    method: {
      ar: "تعتمد المراجعة على بيانات التعدادات والسجلات الحيوية والمسوح. تنتهي التقديرات في ٢٠٢٣، وتُعرض نتائج الإسقاط المتوسط من ٢٠٢٤ إلى ٢٠٢٦.",
      en: "The revision draws on censuses, vital registration and surveys. Estimates end in 2023. The 2024–2026 values are from the medium projection.",
    },
    sourceUrl: un.source_url,
    methodologyUrl: un.methodology_url,
    terms: { ar: "المشاع الإبداعي مع نسب المصنف CC BY 3.0 IGO", en: "CC BY 3.0 IGO" },
    termsUrl: "https://creativecommons.org/licenses/by/3.0/igo/",
    snapshotPath: "/data/syria-demographics-wpp2024.json",
    observations: un.observations.filter(row => row.year <= 2026).map(row => ({
      year: row.year, value: row[measure], status: row.status === "medium_projection" ? "medium_projection" : "estimate",
    })),
  }
}

const idbSeries: IndicatorSeries = {
  id: "idb",
  publisher: { ar: "مكتب الإحصاء الأميركي", en: "U.S. Census Bureau" },
  release: { ar: "قاعدة البيانات الدولية، تشرين الثاني ٢٠٢٦", en: "International Database, November 2026" },
  method: {
    ar: "يستخدم المكتب طريقة المكوّنات السكانية حسب العمر. تشمل السلسلة تقديرات وإسقاطات، وملف سوريا المتاح هنا لا يحدّد سنة الانتقال بينهما.",
    en: "The Census Bureau uses a cohort-component method. The available Syria series contains estimates and projections with an unspecified transition year.",
  },
  sourceUrl: idb.source_url,
  methodologyUrl: "https://www2.census.gov/programs-surveys/international-programs/technical-documentation/methodology/idb-methodology.pdf",
  terms: { ar: "إرشادات المكتب لاستخدام البيانات والاستشهاد بها", en: "Census Bureau reuse and citation guidance" },
  termsUrl: "https://www.census.gov/about/policies/citation.html",
  snapshotPath: "/data/syria-population-idb2026.json",
  observations: idb.observations.filter(row => row.year <= 2026).map(row => ({
    year: row.year, value: row.population, status: "mixed",
  })),
}

const wdiSeries: IndicatorSeries = {
  id: "wdi",
  publisher: {
    ar: "الإحصاءات المالية الدولية لصندوق النقد الدولي عبر البنك الدولي",
    en: "IMF International Financial Statistics via the World Bank",
  },
  release: {
    ar: "مؤشرات التنمية العالمية، تحديث ١١ تشرين الثاني ٢٠٢٦",
    en: "World Development Indicators, 11 November 2026 update",
  },
  method: {
    ar: "يستند المؤشر إلى أسعار سلّة من السلع والخدمات الاستهلاكية. الرمز FP.CPI.TOTL.ZG، وآخر قيمة منشورة لسوريا في هذه السلسلة تعود إلى ٢٠١٩.",
    en: "The index tracks the prices of a basket of consumer goods and services. The indicator code is FP.CPI.TOTL.ZG. The last published Syria value in this series is for 2019.",
  },
  sourceUrl: wdi.sourceUrl,
  methodologyUrl: wdi.methodologyUrl,
  terms: { ar: "المشاع الإبداعي مع نسب المصنف CC BY 4.0", en: wdi.license },
  termsUrl: wdi.licenseUrl,
  snapshotPath: "/data/syria-inflation-wdi-2026-11-11.json",
  observations: wdi.observations.map(row => ({ ...row, status: "published" })),
}

export const indicators: Indicator[] = [
  {
    slug: "population",
    topic: "demographics",
    title: indicatorTitles["population"],
    question: { ar: "كم يبلغ عدد سكان سوريا؟", en: "How many people live in Syria?" },
    definition: {
      ar: "إجمالي عدد سكان سوريا في ١ تموز من كل سنة، بحسب تقديرات وإسقاطات المصدر المختار.",
      en: "Syria’s total population on 1 July of each year, as estimated or projected by the selected source.",
    },
    unit: { ar: "نسمة", en: "people" },
    decimals: 0,
    series: [unSeries("population"), idbSeries],
  },
  {
    slug: "fertility-rate",
    topic: "demographics",
    title: indicatorTitles["fertility-rate"],
    question: { ar: "كيف تغيّر معدل الخصوبة في سوريا؟", en: "How has fertility changed in Syria?" },
    definition: {
      ar: "عدد المواليد المتوقع لكل امرأة إذا سادت معدلات الخصوبة حسب العمر في تلك السنة طوال سنوات الإنجاب.",
      en: "The number of births a woman would have if the year’s age-specific fertility rates applied throughout her childbearing years.",
    },
    unit: { ar: "مولود لكل امرأة", en: "births per woman" },
    decimals: 2,
    series: [unSeries("total_fertility_births_per_woman")],
  },
  {
    slug: "life-expectancy",
    topic: "demographics",
    title: indicatorTitles["life-expectancy"],
    question: { ar: "كيف تغيّر العمر المتوقع عند الولادة في سوريا؟", en: "How has life expectancy at birth changed in Syria?" },
    definition: {
      ar: "عدد السنوات التي يُتوقّع أن يعيشها مولود إذا ظلّت معدلات الوفاة حسب العمر على مستويات تلك السنة طوال حياته.",
      en: "The years a newborn would live if the year’s age-specific mortality rates applied throughout their lifetime.",
    },
    unit: { ar: "سنة", en: "years" },
    decimals: 2,
    series: [unSeries("life_expectancy_at_birth_years")],
  },
  {
    slug: "inflation",
    topic: "economy",
    title: indicatorTitles["inflation"],
    question: { ar: "كيف تغيّرت أسعار المستهلك في سوريا؟", en: "How have consumer prices changed in Syria?" },
    definition: {
      ar: "التغيّر السنوي بالنسبة المئوية في تكلفة سلّة من السلع والخدمات الاستهلاكية.",
      en: "The annual percentage change in the cost of a basket of consumer goods and services.",
    },
    unit: { ar: "٪", en: "%" },
    decimals: 2,
    series: [wdiSeries],
  },
]
