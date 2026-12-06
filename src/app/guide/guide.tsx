'use client';

import { useState } from 'react';
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useLanguage } from '@/contexts/LanguageContext';
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogClose } from "@/components/ui/dialog";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import Image from 'next/image';
import { publicAssetPath } from '@/lib/utils';
import { Check, Plus } from 'lucide-react';
import Link from 'next/link';
import { datasetsForSource, guideDatasetHref } from '@/data/guide-datasets';
import { guideCatalogUrl, guideClassification, guideFacets, guideFacetLabel, guideSourceGroups, matchesGuideFilters, type GuideFilters } from '@/lib/guide-taxonomy';
import { matchesGuideQuery } from '@/lib/guide-search';
import { indicatorGuideEntry } from '@/data/indicator-guide-links';
import sources from '@/data/guide-sources.json';

interface Format {
  id: string;
  en: string;
  ar: string;
}

interface Source {
  title: {
    en: string;
    ar: string;
  };
  description: {
    en: string;
    ar: string;
  };
  url: string;
  logo?: string;
  formats?: Format[];
  topics?: Format[];
}

const catalog: Source[] = sources;
const submissionsOnMain = process.env.NEXT_PUBLIC_GUIDE_SUBMISSIONS_ON_MAIN === 'true';

function ProposalCard({ children }: { children: React.ReactNode }) {
  return (
    <Card className="flex h-full items-center justify-center transition-shadow hover:shadow-lg">
      <CardHeader className="items-center gap-2 text-center">
        <div className="rounded-full bg-muted p-4"><Plus aria-hidden="true" /></div>
        <CardTitle className="text-lg">{children}</CardTitle>
      </CardHeader>
    </Card>
  );
}
const groups = guideSourceGroups(catalog);
const emptyFilters: GuideFilters = { resource: [], subject: [], evidence: [], access: [] };
const facetCopy = {
  ar: { resource: "نوع المادة", subject: "الموضوع", evidence: "نوع الأدلة", access: "طريقة الإتاحة", sourceAccess: "الإتاحة بحسب المادة", more: "الأدلة والإتاحة", reset: "مسح عوامل التصفية", catalog: "دليل للعثور على البيانات", previous: "الرابط السابق", note: "قد تختلف الإتاحة من مادة لأخرى عند المصدر نفسه." },
  en: { resource: "Resource type", subject: "Subject", evidence: "Evidence profile", access: "Access method", sourceAccess: "Access varies by resource", more: "Evidence and access", reset: "Clear filters", catalog: "Dataset discovery catalog", previous: "Previous link", note: "Access may vary between resources from the same source." },
};

function GuideFacet({ facet, language, value, onChange }: { facet: keyof GuideFilters; language: "ar" | "en"; value: string[]; onChange: (value: string[]) => void }) {
  const title = facetCopy[language][facet];
  return (
    <div>
      <h2 className="mb-2 text-sm font-medium">{title}</h2>
      <ToggleGroup type="multiple" value={value} onValueChange={onChange} aria-label={title} className="flex flex-wrap gap-2">
        {Object.entries(guideFacets[facet]).map(([id, label]) => (
          <ToggleGroupItem key={id} value={id} className="rounded-full">{label[language]}</ToggleGroupItem>
        ))}
      </ToggleGroup>
    </div>
  );
}

export default function Guide() {
  const { language } = useLanguage();
  const [query, setQuery] = useState('');
  const [filters, setFilters] = useState<GuideFilters>(emptyFilters);
  const guideText = facetCopy[language];
  const [selectedFormats, setSelectedFormats] = useState<string[]>([]);
  const [selectedTopics, setSelectedTopics] = useState<string[]>([]);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);

  const [submitError, setSubmitError] = useState(false);
  const showOtherFormat = selectedFormats.includes('other');
  const showOtherTopic = selectedTopics.includes('other');

  function handleDialogOpenChange(open: boolean) {
    setDialogOpen(open);
    if (open) {
      setIsSuccess(false);
      setSubmitError(false);
      setSelectedFormats([]);
      setSelectedTopics([]);
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) return;

    const fields = new FormData(event.currentTarget);
    const formats = selectedFormats.map(format => format === 'other' ? fields.get('otherFormat') : format).filter(Boolean);
    const topics = selectedTopics.map(topic => topic === 'other' ? fields.get('otherTopic') : topic).filter(Boolean);
    const data = {
      email: fields.get('email'),
      url: fields.get('url'),
      description: fields.get('description'),
      formats,
      topics,
    };

    setIsSubmitting(true);
    setSubmitError(false);
    try {
      const response = await fetch('https://syriadata-guide-submit-api.vercel.app/api/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error('Submission failed');
      setIsSuccess(true);
    } catch {
      setSubmitError(true);
    } finally {
      setIsSubmitting(false);
    }
  }

  const filteredSources = groups.filter(group => group.members.some(source => {
    const classification = guideClassification(source.url);
    const aliases = [...(source.topics ?? []), ...(source.formats ?? [])].flatMap(tag => [tag.ar, tag.en]);
    if (classification?.title) aliases.push(classification.title.ar, classification.title.en);
    if (classification?.description) aliases.push(classification.description.ar, classification.description.en);
    for (const facet of Object.keys(guideFacets) as (keyof GuideFilters)[]) {
      for (const key of classification?.[facet] ?? []) {
        const label = guideFacetLabel(facet, key);
        if (label) aliases.push(label.ar, label.en);
      }
    }
    return matchesGuideFilters(source.url, filters) && matchesGuideQuery(source, datasetsForSource(guideCatalogUrl(source.url)), query, aliases);
  }));

  return (
    <main className="container mx-auto p-4 sm:py-10">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <h1 className="text-3xl font-bold text-primary">
            {language === 'en' ? 'Syria Data Guide' : 'دليل بيانات سوريا'}
          </h1>
          <div>
            <Dialog>
              <DialogTrigger asChild>
                <Button variant="outline" className="w-full sm:w-auto">
                  {language === 'en' ? 'About' : 'حول'}
                </Button>
              </DialogTrigger>
              <DialogContent
                dir={language === 'ar' ? 'rtl' : 'ltr'}
                className="sm:max-w-[425px]"
              >
                <DialogHeader>
                  <DialogTitle className={`font-arabic ${language === 'ar' ? 'text-right' : ''}`}>
                    {language === 'en' ? 'About' : 'حول'}
                  </DialogTitle>
                </DialogHeader>
                <div className="space-y-2">
                  {language === 'en'
                    ? <>
                        <DialogDescription>
                        A comprehensive guide providing data sources, statistics, and research reports on various topics related to Syrian affairs to assist decision-makers and researchers.
                        </DialogDescription>
                        <DialogDescription>
                          This is an open source project. You can view the source code and contribute on <a href="https://github.com/syriadata/syriadata.net" target="_blank" rel="noopener noreferrer" className="underline hover:text-primary">GitHub</a>.
                        </DialogDescription>
                      </>
                    : <>
                        <DialogDescription className="font-arabic">
                          دليل شامل يوفر مصادر بيانات وإحصائيات وتقارير البحثية حول مواضيع المتنوعة متعلقة بالشأن السوري لمساعدة صناع القرار والباحثين.
                        </DialogDescription>
                        <DialogDescription className="font-arabic">
                          هذا مشروع مفتوح المصدر. يمكنك عرض الكود المصدري والمساهمة على <a href="https://github.com/syriadata/syriadata.net" target="_blank" rel="noopener noreferrer" className="underline hover:text-primary">GitHub</a>.
                        </DialogDescription>
                      </>
                  }
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        <label className="mb-5 grid max-w-lg gap-2 font-semibold">
          {language === 'ar' ? 'ابحث في دليل البيانات' : 'Search the Data Guide'}
          <input type="search" value={query} onChange={event => setQuery(event.target.value)} className="rounded-md border bg-background px-3 py-2 font-normal" />
        </label>
        <div className="mb-6 space-y-4">
          {(["resource", "subject"] as const).map(facet => (
            <GuideFacet key={facet} facet={facet} language={language} value={filters[facet]} onChange={value => setFilters(current => ({ ...current, [facet]: value }))} />
          ))}
          <details className="rounded-md border px-3 py-2">
            <summary className="cursor-pointer font-medium">{guideText.more}</summary>
            <div className="mt-3 space-y-3">
              {(["evidence", "access"] as const).map(facet => (
                <GuideFacet key={facet} facet={facet} language={language} value={filters[facet]} onChange={value => setFilters(current => ({ ...current, [facet]: value }))} />
              ))}
              <p className="text-sm text-muted-foreground">{guideText.note}</p>
            </div>
          </details>
          {(query || Object.values(filters).some(value => value.length > 0)) && (
            <Button type="button" variant="outline" onClick={() => { setFilters(emptyFilters); setQuery(''); }}>{guideText.reset}</Button>
          )}
        </div>
        {filteredSources.length === 0 && <p role="status" className="mb-6">{language === 'ar' ? 'لا توجد مصادر مطابقة.' : 'No matching sources.'}</p>}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredSources.map(({ key, members }) => {
            const source = members[0];
            const classification = guideClassification(source.url);
            const grouped = key === "worldpop" && members.length > 1;
            const previousUrl = guideCatalogUrl(source.url);
            const sourceHref = grouped ? "https://hub.worldpop.org/" : classification?.href ?? source.url;
            const title = grouped ? { ar: "وورلد بوب (WorldPop)", en: "WorldPop" } : classification?.title ?? source.title;
            const description = grouped
              ? { ar: "مجموعات بيانات شبكية لسكان سوريا، تشمل التوزيع حسب العمر والجنس.", en: "Gridded population datasets for Syria, including age and sex breakdowns." }
              : classification?.description ?? source.description;
            const entry = indicatorGuideEntry(previousUrl);
            const datasets = members.flatMap(member => datasetsForSource(guideCatalogUrl(member.url)));
            return (
              <Card key={key} id={entry?.anchor} className="flex h-full flex-col hover:shadow-lg transition-shadow">
                <a href={sourceHref} target="_blank" rel="noopener noreferrer" className="block grow rounded-lg">
                  <CardHeader className="h-full flex flex-col">
                    <div className="flex items-center gap-2">
                      {source.logo && (
                        <Image
                          src={publicAssetPath(source.logo)}
                          alt=""
                          onError={event => {
                            const image = event.currentTarget;
                            const fallback = publicAssetPath('/globe.svg');
                            if (image.getAttribute('src') !== fallback) image.src = fallback;
                          }}
                          width={80}
                          height={80}
                          className="size-16 shrink-0 rounded object-contain"
                        />
                      )}
                      <CardTitle className="text-primary">{title[language]}</CardTitle>
                    </div>
                    <CardDescription className="flex-grow text-primary">
                      {description[language]}
                    </CardDescription>
                    <div className="mt-2 flex flex-wrap gap-1">
                      {(["resource", "subject"] as const).flatMap(facet => (classification?.[facet] ?? []).map(id => (
                        <span key={`${facet}-${id}`} className={`inline-flex items-center rounded-full px-2 py-1 text-xs ${facet === "resource" ? "bg-primary/10 font-medium" : "bg-muted"}`}>
                          {guideFacetLabel(facet, id)?.[language]}
                        </span>
                      )))}
                      {classification?.role === "catalog" && !classification.resource.length && <span className="text-xs text-muted-foreground">{guideText.catalog}</span>}
                    </div>
                    {!!classification?.access.length && (
                      <p className="text-xs text-muted-foreground">
                        {guideText.sourceAccess} · {classification.access.map(id => guideFacetLabel("access", id)?.[language]).join(" · ")}
                        {classification.accessNote && <span className="mt-1 block">{classification.accessNote[language]}</span>}
                      </p>
                    )}
                  </CardHeader>
                </a>
                {(entry || datasets.length > 0 || grouped || classification?.href || classification?.related) && (
                  <ul className="mx-6 mb-5 flex flex-wrap gap-x-3 gap-y-2 border-t pt-3 text-sm text-[#03695d]">
                    {grouped && members.map(member => (
                      <li key={member.url}>
                        <a href={member.url} className="underline underline-offset-4">{member.title[language]}</a>
                      </li>
                    ))}
                    {classification?.related && <li><a href={classification.related.url} className="underline underline-offset-4">{classification.related[language]}</a></li>}
                    {classification?.href && <li><a href={previousUrl} className="underline underline-offset-4">{guideText.previous}</a></li>}
                    {datasets.map(dataset => (
                      <li key={dataset.slug}>
                        <Link href={guideDatasetHref(dataset.slug)} className="underline underline-offset-4">{dataset.title[language]} · {language === 'ar' ? 'الإصدارات' : 'Releases'}</Link>
                      </li>
                    ))}
                    {entry?.indicators.map(({ slug, title }) => (
                      <li key={slug}>
                        <Link href={`/stats/${slug}/`} className="underline underline-offset-4">{title[language]}</Link>
                      </li>
                    ))}
                  </ul>
                )}
              </Card>
            );
          })}
          {submissionsOnMain ? (
            <Dialog open={dialogOpen} onOpenChange={handleDialogOpenChange}>
              <DialogTrigger asChild>
                <button type="button" className="h-full cursor-pointer">
                  <ProposalCard>{language === 'ar' ? 'اقترح مصدراً' : 'Propose a Source'}</ProposalCard>
                </button>
              </DialogTrigger>
              <DialogContent
                className="sm:max-w-[500px] dialog-content-scroll"
                dir={language === 'ar' ? 'rtl' : 'ltr'}
              >


                  {isSuccess ? (
                    <div className="space-y-4 text-center">
                      <Check aria-hidden="true" className="mx-auto size-7 text-green-700" />
                      <DialogTitle>{language === 'en' ? 'Thank you for your submission!' : 'شكراً على مساهمتك!'}</DialogTitle>
                      <DialogDescription>{language === 'en' ? 'We received your source suggestion and will review it.' : 'تلقّينا اقتراحك وسنراجعه.'}</DialogDescription>
                      <DialogClose asChild><Button>{language === 'en' ? 'Close' : 'إغلاق'}</Button></DialogClose>
                    </div>
                  ) : (
                    <>
                    <DialogHeader>
                      <DialogTitle className={language === 'ar' ? 'font-arabic text-right' : ''}>
                        {language === 'en' ? 'Propose a New Data Source' : 'اقترح مصدر بيانات جديد'}
                      </DialogTitle>
                      <DialogDescription className={language === 'ar' ? 'font-arabic text-right' : ''}>
                        {language === 'en'
                          ? 'Fill in the details about the data source you would like to propose.'
                          : 'املأ تفاصيل مصدر البيانات الذي تريد اقتراحه.'}
                      </DialogDescription>
                    </DialogHeader>
                    <form
                      className={`space-y-4 ${language === 'ar' ? 'font-arabic text-right' : ''}`}
                      onSubmit={handleSubmit}
                    >
                      <div className="space-y-2">
                        <label className={`text-sm font-medium ${language === 'ar' ? 'font-arabic' : ''}`}>
                          {language === 'en' ? (
                            <>Email <span className="text-muted-foreground">(optional, for contacting you)</span></>
                          ) : (
                            <>البريد الإلكتروني <span className="text-muted-foreground">(اختياري، للتواصل معك)</span></>
                          )}
                        </label>
                        <input
                          type="email"
                          name="email"
                          className="w-full rounded-md border p-2"
                          placeholder={language === 'en' ? 'your@email.com' : 'your@email.com'}
                        />
                      </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium">
                        {language === 'en' ? (
                          <>Link <span className="text-muted-foreground">(e.g. add a Google Drive link in case you want to share a dataset)</span></>
                        ) : (
                          <>الرابط <span className="text-muted-foreground">(مثلاً: رابط غوغل درايف لملفات البيانات)</span></>
                        )}
                      </label>
                      <input
                        type="url"
                        name="url"
                        required
                        className="w-full rounded-md border p-2"
                        placeholder={language === 'en' ? 'https://...' : 'https://...'}
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium">
                      {language === 'en' ? (
                        <>Select Format <span className="text-muted-foreground">(you can select multiple items)</span></>
                      ) : (
                        <>اختر الصيغة <span className="text-muted-foreground">(يمكنك اختيار أكثر من بند)</span></>
                      )}
                      </label>
                      <ToggleGroup
                        type="multiple"
                        value={selectedFormats}
                        onValueChange={setSelectedFormats}
                        className={`flex flex-wrap gap-2 ${language === 'ar' ? 'flex-row-reverse' : ''}`}
                      >
                        <ToggleGroupItem value="geospatial" className="rounded-full">
                          {language === 'en' ? 'Geospatial' : 'بيانات جغرافية'}
                        </ToggleGroupItem>
                        <ToggleGroupItem value="stats" className="rounded-full">
                          {language === 'en' ? 'Statistics & Indicators' : 'احصائيات ومؤشرات'}
                        </ToggleGroupItem>
                        <ToggleGroupItem value="reports" className="rounded-full">
                          {language === 'en' ? 'Reports' : 'تقارير'}
                        </ToggleGroupItem>
                        <ToggleGroupItem value="visualizations" className="rounded-full">
                          {language === 'en' ? 'Visualizations' : 'تصورات بيانية'}
                        </ToggleGroupItem>
                        <ToggleGroupItem value="raw" className="rounded-full">
                          {language === 'en' ? 'Raw' : 'بيانات خام'}
                        </ToggleGroupItem>
                        <ToggleGroupItem value="other" className="rounded-full">
                          {language === 'en' ? 'Other' : 'أخرى'}
                        </ToggleGroupItem>
                      </ToggleGroup>
                      {showOtherFormat && (
                        <input
                          type="text"
                          name="otherFormat"
                          className="w-full rounded-md border p-2 mt-2"
                          placeholder={language === 'en' ? 'Please specify format...' : 'يرجى تحديد الصيغة...'}
                          required
                        />
                      )}
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium">
                      {language === 'en' ? (
                        <>Select Topic <span className="text-muted-foreground">(you can select multiple items)</span></>
                      ) : (
                        <>اختر الموضوع <span className="text-muted-foreground">(يمكنك اختيار أكثر من بند)</span></>
                      )}
                      </label>
                      <ToggleGroup
                        type="multiple"
                        value={selectedTopics}
                        onValueChange={setSelectedTopics}
                        className={`flex flex-wrap gap-2 ${language === 'ar' ? 'flex-row-reverse' : ''}`}
                      >
                        <ToggleGroupItem value="population" className="rounded-full">
                          {language === 'en' ? 'Population' : 'سكان'}
                        </ToggleGroupItem>
                        <ToggleGroupItem value="society" className="rounded-full">
                          {language === 'en' ? 'Society' : 'المجتمع'}
                        </ToggleGroupItem>
                        <ToggleGroupItem value="economy" className="rounded-full">
                          {language === 'en' ? 'Economy' : 'اقتصاد'}
                        </ToggleGroupItem>
                        <ToggleGroupItem value="humanitarian" className="rounded-full">
                          {language === 'en' ? 'Humanitarian' : 'إنسانية'}
                        </ToggleGroupItem>
                        <ToggleGroupItem value="osint" className="rounded-full">
                          {language === 'en' ? 'Open-Source Investigations' : 'تحقيقات مفتوحة المصدر'}
                        </ToggleGroupItem>
                        <ToggleGroupItem value="conflicts" className="rounded-full">
                          {language === 'en' ? 'Conflicts' : 'النزاعات'}
                        </ToggleGroupItem>
                        <ToggleGroupItem value="archive" className="rounded-full">
                          {language === 'en' ? 'Archive' : 'أرشيف'}
                        </ToggleGroupItem>
                        <ToggleGroupItem value="policy" className="rounded-full">
                          {language === 'en' ? 'Policy Analysis' : 'تحليل السياسات'}
                        </ToggleGroupItem>
                        <ToggleGroupItem value="migration" className="rounded-full">
                          {language === 'en' ? 'Migration & Displacement' : 'الهجرة والنزوح'}
                        </ToggleGroupItem>
                        <ToggleGroupItem value="environment" className="rounded-full">
                          {language === 'en' ? 'Environment' : 'البيئة'}
                        </ToggleGroupItem>
                        <ToggleGroupItem value="other" className="rounded-full">
                          {language === 'en' ? 'Other' : 'أخرى'}
                        </ToggleGroupItem>
                      </ToggleGroup>
                      {showOtherTopic && (
                        <input
                          type="text"
                          name="otherTopic"
                          className="w-full rounded-md border p-2 mt-2"
                          placeholder={language === 'en' ? 'Please specify topic...' : 'يرجى تحديد الموضوع...'}
                          required
                        />
                      )}
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium">
                        {language === 'en' ? (
                          <>Description <span className="text-muted-foreground">(optional)</span></>
                        ) : (
                          <>الوصف <span className="text-muted-foreground">(اختياري)</span></>
                        )}
                      </label>
                      <textarea
                        name="description"
                        className="w-full rounded-md border p-2 min-h-[100px]"
                        rows={4}
                        placeholder={language === 'en' ? 'Brief description of the data source...' : 'وصف موجز لمصدر البيانات...'}
                      />
                    </div>
                    <div className={`flex gap-2 ${language === 'ar' ? 'justify-start' : 'justify-end'}`}>
                    {submitError && (
                      <p role="alert" className="text-sm text-destructive">
                        {language === 'en' ? 'The suggestion could not be sent. Please try again.' : 'تعذّر إرسال الاقتراح. حاول مرة أخرى.'}
                      </p>
                    )}
                      <DialogClose asChild>
                        <Button variant="outline" disabled={isSubmitting}>
                          {language === 'en' ? 'Cancel' : 'إلغاء'}
                        </Button>
                      </DialogClose>
                      <Button type="submit" disabled={isSubmitting}>
                        {isSubmitting ? (
                          <div className="flex items-center gap-2">
                            <div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                            {language === 'en' ? 'Submitting...' : 'جاري الإرسال...'}
                          </div>
                        ) : (
                          language === 'en' ? 'Submit' : 'إرسال'
                        )}
                      </Button>
                    </div>
                  </form>
                  </>

                )}

            </DialogContent>
            </Dialog>
          ) : (
            <a className="h-full" href="https://guide.syriadata.net/">
              <ProposalCard>{language === 'ar' ? 'اقترح مصدراً عبر الدليل السابق' : 'Propose a source on the original guide'}</ProposalCard>
            </a>
          )}
        </div>


    </main>
  );
}
