import { indicatorTitles } from "./indicator-titles.mjs"
import type { Indicator, IndicatorSeries, LocalizedText } from "@/lib/indicator-view"
import un from "../../public/data/syria-demographics-wpp2024.json" with { type: "json" }
import idb from "../../public/data/syria-population-idb2026.json" with { type: "json" }
import igme from "../../public/data/syria-child-mortality-un-igme-2025.json" with { type: "json" }
import wdi from "../../public/data/syria-inflation-wdi-2026-11-11.json" with { type: "json" }
import electricity from "../../public/data/syria-electricity-access-wdi-2026-11-11.json" with { type: "json" }
import water from "../../public/data/syria-basic-drinking-water-wdi-2026-11-11.json" with { type: "json" }

export const indicatorTopics = {
  demographics: { ar: "السكان والصحة", en: "Population and health" },
  services: { ar: "الخدمات الأساسية", en: "Essential services" },
  economy: { ar: "الاقتصاد", en: "Economy" },
} satisfies Record<Indicator["topic"], LocalizedText>

const percent = { ar: "٪", en: "%" }
const perThousand = { ar: "وفاة لكل ألف مولود حي", en: "deaths per 1,000 live births" }

type UnMeasure = "population" | "total_fertility_births_per_woman" | "life_expectancy_at_birth_years"
type CensusMeasure = UnMeasure | "infant_mortality_per_1000" | "under_five_mortality_per_1000"

function unSeries(measure: UnMeasure): IndicatorSeries {
  return {
    id: "un",
    publisher: { ar: "شعبة السكان بالأمم المتحدة", en: "United Nations Population Division" },
    release: { ar: "التوقعات السكانية في العالم ٢٠٢٤", en: "World Population Prospects 2024" },
    method: {
      ar: "تعتمد المراجعة على بيانات التعدادات والسجلات الحيوية والمسوح. تنتهي التقديرات في ٢٠٢٣، وتُعرض نتائج الإسقاط المتوسط من ٢٠٢٤ إلى ٢١٠٠.",
      en: "The revision draws on censuses, vital registration and surveys. Estimates end in 2023. The 2024–2100 values use the medium projection.",
    },
    sourceUrl: un.source_url,
    methodologyUrl: un.methodology_url,
    terms: { ar: "المشاع الإبداعي مع نسب المصنف CC BY 3.0 IGO", en: "CC BY 3.0 IGO" },
    termsUrl: "https://creativecommons.org/licenses/by/3.0/igo/",
    snapshotPath: "/data/syria-demographics-wpp2024.json",
    observations: un.observations.map(row => ({
      year: row.year, value: row[measure], status: row.status === "medium_projection" ? "medium_projection" : "estimate",
    })),
  }
}

function censusSeries(measure: CensusMeasure): IndicatorSeries {
  return {
    id: "idb",
    publisher: { ar: "مكتب الإحصاء الأميركي", en: "U.S. Census Bureau" },
    release: { ar: "قاعدة البيانات الدولية، تشرين الثاني ٢٠٢٦", en: "International Database, November 2026" },
    method: {
      ar: "يستخدم المكتب طريقة المكوّنات السكانية حسب العمر. القيم من ٢٠٢٧ فصاعداً إسقاطات. لا يحدّد ملف سوريا سنة الانتقال من التقديرات إلى الإسقاطات ضمن السنوات حتى ٢٠٢٦.",
      en: "The Census Bureau uses a cohort-component method. Values from 2027 onward are projections. The Syria file does not identify the estimate-to-projection transition within the years through 2026.",
    },
    sourceUrl: idb.source_url,
    methodologyUrl: "https://www2.census.gov/programs-surveys/international-programs/technical-documentation/methodology/idb-methodology.pdf",
    terms: { ar: "إرشادات المكتب لاستخدام البيانات والاستشهاد بها", en: "Census Bureau reuse and citation guidance" },
    termsUrl: "https://www.census.gov/about/policies/citation.html",
    snapshotPath: "/data/syria-population-idb2026.json",
    observations: idb.observations.flatMap(row => {
      const value = row[measure]
      return value === undefined ? [] : [{ year: row.year, value, status: row.year >= 2027 ? "projection" : "mixed" }]
    }),
  }
}

function mortalitySeries(measure: keyof typeof igme.observations): IndicatorSeries {
  return {
    id: "igme",
    publisher: { ar: "فريق الأمم المتحدة المشترك لتقدير وفيات الأطفال عبر اليونيسف", en: igme.publisher },
    release: { ar: "تقديرات وفيات الأطفال ٢٠٢٥، نُشرت في ٢٠٢٦", en: igme.release },
    method: {
      ar: "تقديرات نموذجية لكلا الجنسين، مبنية على سجلات الأحوال المدنية والتعدادات والمسوح المتاحة. تُعرض حدود عدم اليقين الواردة في بيانات الناشر.",
      en: "Modelled estimates for both sexes using available vital registration, census and survey data. The published uncertainty bounds accompany the selected values.",
    },
    sourceUrl: igme.sourceUrl,
    methodologyUrl: igme.methodologyUrl,
    terms: { ar: "المشاع الإبداعي مع نسب المصنف CC BY 3.0 IGO", en: igme.license },
    termsUrl: igme.licenseUrl,
    snapshotPath: "/data/syria-child-mortality-un-igme-2025.json",
    observations: igme.observations[measure].map(row => ({ ...row, status: "estimate" })),
  }
}

function wdiSeries(dataset: typeof wdi | typeof electricity | typeof water, publisher: LocalizedText, method: LocalizedText, snapshotPath: string, status: "published" | "estimate" = "published"): IndicatorSeries {
  return {
    id: "wdi", publisher, method, snapshotPath,
    release: {
      ar: "مؤشرات التنمية العالمية، تحديث ١١ تشرين الثاني ٢٠٢٦",
      en: "World Development Indicators, 11 November 2026 update",
    },
    sourceUrl: dataset.sourceUrl,
    methodologyUrl: dataset.methodologyUrl,
    terms: { ar: "المشاع الإبداعي مع نسب المصنف CC BY 4.0", en: dataset.license },
    termsUrl: dataset.licenseUrl,
    observations: dataset.observations.map(row => ({ ...row, status })),
  }
}

export const indicators: Indicator[] = [
  {
    slug: "population", topic: "demographics", title: indicatorTitles.population, defaultPeriod: "2026",
    question: { ar: "كم يبلغ عدد سكان سوريا؟", en: "How many people live in Syria?" },
    definition: {
      ar: "إجمالي عدد سكان سوريا في ١ تموز من كل سنة، بحسب تقديرات وإسقاطات المصدر المختار.",
      en: "Syria’s total population on 1 July of each year, as estimated or projected by the selected source.",
    },
    unit: { ar: "نسمة", en: "people" }, decimals: 0,
    series: [unSeries("population"), censusSeries("population")],
  },
  {
    slug: "fertility-rate", topic: "demographics", title: indicatorTitles["fertility-rate"], defaultPeriod: "2026",
    question: { ar: "كيف تغيّر معدل الخصوبة في سوريا؟", en: "How has fertility changed in Syria?" },
    definition: {
      ar: "عدد المواليد المتوقع لكل امرأة إذا سادت معدلات الخصوبة حسب العمر في تلك السنة طوال سنوات الإنجاب.",
      en: "The number of births a woman would have if the year’s age-specific fertility rates applied throughout her childbearing years.",
    },
    unit: { ar: "مولود لكل امرأة", en: "births per woman" }, decimals: 2,
    series: [unSeries("total_fertility_births_per_woman"), censusSeries("total_fertility_births_per_woman")],
  },
  {
    slug: "life-expectancy", topic: "demographics", title: indicatorTitles["life-expectancy"], defaultPeriod: "2026",
    question: { ar: "كيف تغيّر العمر المتوقع عند الولادة في سوريا؟", en: "How has life expectancy at birth changed in Syria?" },
    definition: {
      ar: "عدد السنوات التي يُتوقّع أن يعيشها مولود إذا ظلّت معدلات الوفاة حسب العمر على مستويات تلك السنة طوال حياته.",
      en: "The years a newborn would live if the year’s age-specific mortality rates applied throughout their lifetime.",
    },
    unit: { ar: "سنة", en: "years" }, decimals: 2,
    series: [unSeries("life_expectancy_at_birth_years"), censusSeries("life_expectancy_at_birth_years")],
  },
  {
    slug: "infant-mortality", topic: "demographics", title: indicatorTitles["infant-mortality"], defaultPeriod: "2024",
    question: { ar: "كيف تغيّرت وفيات الرضّع في سوريا؟", en: "How has infant mortality changed in Syria?" },
    definition: {
      ar: "احتمال الوفاة قبل بلوغ سنة من العمر، معبّراً عنه بعدد الوفيات لكل ألف مولود حي من الجنسين.",
      en: "The probability of dying before the first birthday, expressed per 1,000 live births for both sexes.",
    },
    unit: perThousand, decimals: 2,
    series: [mortalitySeries("infant"), censusSeries("infant_mortality_per_1000")],
  },
  {
    slug: "under-five-mortality", topic: "demographics", title: indicatorTitles["under-five-mortality"], defaultPeriod: "2024",
    question: { ar: "كيف تغيّرت وفيات الأطفال دون الخامسة في سوريا؟", en: "How has under-five mortality changed in Syria?" },
    definition: {
      ar: "احتمال الوفاة قبل بلوغ الخامسة من العمر، معبّراً عنه بعدد الوفيات لكل ألف مولود حي من الجنسين.",
      en: "The probability of dying before the fifth birthday, expressed per 1,000 live births for both sexes.",
    },
    unit: perThousand, decimals: 2,
    series: [mortalitySeries("under_five"), censusSeries("under_five_mortality_per_1000")],
  },
  {
    slug: "electricity-access", topic: "services", title: indicatorTitles["electricity-access"],
    question: { ar: "كم تبلغ نسبة السكان الذين تتوفّر لهم الكهرباء؟", en: "What share of people have access to electricity?" },
    definition: {
      ar: "نسبة السكان الذين تتوفّر لهم الكهرباء من الشبكة أو من مصادر مثل الأنظمة الشمسية. يقيس المؤشر إمكانية الوصول، بينما تتطلّب ساعات التشغيل وموثوقية الخدمة مقاييس أخرى.",
      en: "The share of people with access to electricity from the grid or sources such as solar systems. Hours of supply and service reliability require separate measures.",
    },
    unit: percent, decimals: 1,
    series: [wdiSeries(electricity, {
      ar: "تقرير تتبّع الهدف السابع، قاعدة بيانات الكهرباء العالمية لدى البنك الدولي", en: electricity.publisher,
    }, {
      ar: "تجمع قاعدة البيانات العالمية للكهرباء بيانات التعدادات والمسوح الأسرية وتقديرات تغطية السكان. رمز المؤشر EG.ELC.ACCS.ZS.",
      en: "The Global Electrification Database compiles census and household survey evidence and population access estimates. Indicator EG.ELC.ACCS.ZS.",
    }, "/data/syria-electricity-access-wdi-2026-11-11.json", "estimate")],
  },
  {
    slug: "basic-drinking-water", topic: "services", title: indicatorTitles["basic-drinking-water"],
    question: { ar: "كم تبلغ نسبة السكان الذين يستخدمون خدمات مياه الشرب الأساسية على الأقل؟", en: "What share of people use at least basic drinking water services?" },
    definition: {
      ar: "نسبة السكان الذين يستخدمون مصدراً محسّناً لمياه الشرب يستطيعون الوصول إليه والعودة منه خلال ٣٠ دقيقة، بما في ذلك وقت الانتظار. يشمل المؤشر الخدمات المُدارة بأمان.",
      en: "The share of people using an improved drinking water source that can be reached in a round trip of 30 minutes or less, including queuing. This includes safely managed services.",
    },
    unit: percent, decimals: 1,
    series: [wdiSeries(water, {
      ar: "برنامج الرصد المشترك لمنظمة الصحة العالمية واليونيسف، عبر البنك الدولي", en: water.publisher,
    }, {
      ar: "يستند البرنامج إلى المسوح والتعدادات والسجلات الإدارية. تُقاس سلامة المياه وتوافرها في مؤشر الخدمات المُدارة بأمان. رمز المؤشر SH.H2O.BASW.ZS.",
      en: "JMP draws on surveys, censuses and administrative data. Water quality and availability are assessed in the safely managed indicator. Indicator SH.H2O.BASW.ZS.",
    }, "/data/syria-basic-drinking-water-wdi-2026-11-11.json", "estimate")],
  },
  {
    slug: "inflation", topic: "economy", title: indicatorTitles.inflation,
    question: { ar: "كيف تغيّرت أسعار المستهلك في سوريا؟", en: "How have consumer prices changed in Syria?" },
    definition: {
      ar: "التغيّر السنوي بالنسبة المئوية في تكلفة سلّة من السلع والخدمات الاستهلاكية.",
      en: "The annual percentage change in the cost of a basket of consumer goods and services.",
    },
    unit: percent, decimals: 2,
    series: [wdiSeries(wdi, {
      ar: "الإحصاءات المالية الدولية لصندوق النقد الدولي عبر البنك الدولي", en: "IMF International Financial Statistics via the World Bank",
    }, {
      ar: "يستند المؤشر إلى أسعار سلّة من السلع والخدمات الاستهلاكية. الرمز FP.CPI.TOTL.ZG، وآخر قيمة منشورة لسوريا في هذه السلسلة تعود إلى ٢٠١٩.",
      en: "The index tracks the prices of a basket of consumer goods and services. The indicator code is FP.CPI.TOTL.ZG. The last published Syria value in this series is for 2019.",
    }, "/data/syria-inflation-wdi-2026-11-11.json")],
  },
]
