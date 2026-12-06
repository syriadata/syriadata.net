import wdi from "../../public/archive/world-bank/wdi-syria-cpi-inflation/2026-12-01/metadata.json" with { type: "json" }
import wpp from "../../public/data/syria-demographics-wpp2024.json" with { type: "json" }
import idb from "../../public/data/syria-population-idb2026.json" with { type: "json" }
import wfp from "./syria-cost-of-living-wfp.json" with { type: "json" }

export type BilingualText = { ar: string; en: string }
type GuideFile = { label: BilingualText; href: string; kind: "original" | "extract" }
type GuideRelease = {
  id: string
  label: BilingualText
  sourceUrl: string
  resource: ("datasets" | "indicators" | "reports")[]
  evidence: ("quantitative" | "qualitative")[]
  coverage?: string
  capturedOn?: string
  sourceUpdatedOn?: string
  termsUrl?: string
  provenanceUrl?: string
  files?: GuideFile[]
  bulletinIssue?: number
}
export type GuideDataset = {
  slug: string
  guideSourceUrl: string
  publisherUrl: string
  title: BilingualText
  description: BilingualText
  aliases?: string[]
  explorerHref?: string
  releases: GuideRelease[]
}

const archive = "/archive/world-bank/wdi-syria-cpi-inflation/2026-12-01/"
const pdf = { ar: "فتح PDF عند الناشر", en: "Open publisher PDF" }
const extract = { ar: "تنزيل مستخرج سوريا (JSON)", en: "Download Syria extract (JSON)" }
const wfpUrl = "https://dataviz.vam.wfp.org/the-middle-east-and-northern-africa/syrian-arab-republic/overview?current_page=1&country=syr"
const uisUrl = "https://download.uis.unesco.org/SDG4/SDG4-Profile-Syrian%20Arab%20Republic.pdf"
const iomUrl = "https://dtm.iom.int/reports/syrian-arab-republic-population-mobility-and-baseline-assessment-round-20-01-30-september"

export const guideDatasets: GuideDataset[] = [
  {
    slug: "wdi-syria-cpi-inflation", aliases: ["WDI", "CPI", "FP.CPI.TOTL.ZG", "التضخم"], guideSourceUrl: "https://data.worldbank.org/country/syrian-arab-republic",
    publisherUrl: wdi.publisherUrl, title: wdi.title, explorerHref: "/stats/inflation/",
    description: { ar: "إحصاءات صندوق النقد الدولي المالية الدولية عبر مؤشرات التنمية العالمية للبنك الدولي.", en: "IMF International Financial Statistics via the World Bank’s World Development Indicators." },
    releases: [{
      id: wdi.sourceUpdatedOn, resource: ["datasets", "indicators"], evidence: ["quantitative"], label: { ar: "تحديث مؤشرات التنمية العالمية", en: "World Development Indicators update" },
      sourceUrl: wdi.sourceUrl, coverage: "1960–2019", capturedOn: wdi.capturedOn, sourceUpdatedOn: wdi.sourceUpdatedOn,
      termsUrl: wdi.licenseEvidenceUrl, provenanceUrl: archive + "metadata.json",
      files: [{ label: { ar: "تنزيل النسخة المؤرّخة (JSON)", en: "Download dated snapshot (JSON)" }, href: archive + wdi.file, kind: "original" }],
    }],
  },
  {
    slug: "un-wpp", aliases: ["WPP", "UN DESA"], guideSourceUrl: wpp.source_url, publisherUrl: wpp.source_url,
    title: { ar: "التوقعات السكانية في العالم", en: "World Population Prospects" },
    description: { ar: "تقديرات الأمم المتحدة للسكان وإسقاطاتها لسوريا.", en: "United Nations population estimates and projections for Syria." },
    explorerHref: "/stats/population/",
    releases: [{
      id: "2024", resource: ["datasets", "indicators"], evidence: ["quantitative"], label: { ar: "إصدار 2024", en: "2024 revision" }, sourceUrl: wpp.source_file,
      coverage: "1950–2100", capturedOn: wpp.retrieved, termsUrl: wpp.license_url,
      files: [{ label: extract, href: "/data/syria-demographics-wpp2024.json", kind: "extract" }],
    }],
  },
  {
    slug: "us-census-idb", aliases: ["IDB", "US Census"], guideSourceUrl: "https://www.census.gov/programs-surveys/international-programs/about/idb.html",
    publisherUrl: idb.source_url, title: { ar: "قاعدة البيانات الدولية للسكان", en: "International Database" },
    description: { ar: "سلاسل سوريا من مكتب الإحصاء الأميركي.", en: "Syria series from the U.S. Census Bureau." }, explorerHref: "/stats/population/",
    releases: [{
      id: "2026-11", resource: ["datasets", "indicators"], evidence: ["quantitative"], label: { ar: "إصدار تشرين الثاني 2026", en: "November 2026 release" },
      sourceUrl: idb.source_file, capturedOn: idb.retrieved, coverage: "1950–2100", termsUrl: idb.terms_url,
      files: [{ label: extract, href: "/data/syria-population-idb2026.json", kind: "extract" }],
    }],
  },
  {
    slug: "unesco-uis-syria-sdg4", aliases: ["UIS", "UNESCO", "SDG4", "اليونسكو"], guideSourceUrl: "https://www.uis.unesco.org/en/data", publisherUrl: uisUrl,
    title: { ar: "ملف سوريا للتعليم — الهدف الرابع للتنمية المستدامة", en: "Syria SDG 4 education country profile" },
    description: { ar: "مؤشرات التعليم المنشورة في ملف سوريا لمعهد اليونسكو للإحصاء.", en: "Education indicators from the UNESCO Institute for Statistics country profile." },
    releases: [{ id: "country-profile", resource: ["indicators", "reports"], evidence: ["quantitative"], label: { ar: "الملف القطري", en: "Country profile" }, sourceUrl: uisUrl, files: [{ label: pdf, href: uisUrl, kind: "original" }] }],
  },
  {
    slug: "iom-dtm-syria-mobility-baseline", aliases: ["IOM", "DTM", "IDP", "النزوح والعودة"], guideSourceUrl: "https://syria.iom.int/data-and-resources", publisherUrl: iomUrl,
    title: { ar: "تقييم التنقّل والنزوح في سوريا", en: "Syria Population Mobility and Baseline Assessment" },
    description: { ar: "سلسلة تقارير مصفوفة تتبّع النزوح التابعة للمنظمة الدولية للهجرة.", en: "International Organization for Migration Displacement Tracking Matrix reports." },
    releases: [{
      id: "round-20", resource: ["reports", "indicators"], evidence: ["quantitative", "qualitative"], label: { ar: "الجولة 20 — أيلول 2026", en: "Round 20 — September 2026" },
      coverage: "2026-09-01 – 2026-09-30", sourceUrl: iomUrl,
    }],
  },
  {
    slug: "wfp-syria-market-bulletins", aliases: ["WFP", "VAM", "MEB", "أسعار"], guideSourceUrl: wfpUrl, publisherUrl: wfpUrl,
    title: { ar: "نشرات أسعار السوق في سوريا", en: "Syria Monthly Market Price Bulletins" },
    description: { ar: "نشرات برنامج الأغذية العالمي وأسعار سلة الإنفاق والسلع.", en: "World Food Programme reports on the expenditure basket and commodity prices." },
    explorerHref: "/stats/cost-of-living/",
    releases: wfp.months.map(issue => ({
      id: String(issue.issue), resource: ["reports", "indicators"], evidence: ["quantitative", "qualitative"], label: { ar: `العدد ${issue.issue}`, en: `Issue ${issue.issue}` },
      coverage: issue.period, sourceUrl: issue.url,
      capturedOn: wfp.retrieved, termsUrl: "https://cdn.wfp.org/legal/terms/", bulletinIssue: issue.issue,
    })),
  },
]

export function datasetsForSource(url: string) {
  return guideDatasets.filter(record => record.guideSourceUrl.replace(/\/$/, "") === url.replace(/\/$/, ""))
}

export function guideDatasetHref(slug: string, releaseId?: string) {
  return `/guide/datasets/${slug}/${releaseId ? `#release-${releaseId}` : ""}`
}
