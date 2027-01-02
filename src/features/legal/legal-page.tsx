import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getLocale, getT } from "@/i18n/server";
import type { Locale, Message } from "@/i18n/translate";
import { LEGAL_DATE, type Section } from "./content";

export async function LegalPage({ title, sections }: { title: Message; sections: Record<Locale, Section[]> }) {
  const [t, locale] = await Promise.all([getT(), getLocale()]);
  const date = new Date(LEGAL_DATE).toLocaleDateString(locale, { dateStyle: "long", timeZone: "UTC" });
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-[68ch] px-5 pt-28 pb-10">
        <h1 className="display text-4xl sm:text-5xl">{t(title)}</h1>
        <p className="mt-4 text-ink-soft">{t("In effect since {date}.", { date })}</p>
        {sections[locale].map((section) => (
          <section key={section.title} className="mt-10 grid gap-3 leading-relaxed">
            <h2 className="text-xl font-bold">{section.title}</h2>
            {section.body.map((part, i) =>
              typeof part === "string" ? (
                <p key={i}>{part}</p>
              ) : (
                <ul key={i} className="grid list-disc gap-1.5 pl-5 marker:text-iris">
                  {part.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
              ),
            )}
          </section>
        ))}
      </main>
      <SiteFooter />
    </>
  );
}
