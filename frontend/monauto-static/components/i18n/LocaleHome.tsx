import type { Metadata } from "next";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import { getAllPosts } from "@/lib/posts";
import { UI, LANG_META, localizedCategories, localizedCategory, type Lang } from "@/lib/i18n";
import { getTranslatedPosts, legacyEnglish } from "@/lib/translations";
import JsonLd from "@/components/JsonLd";
import LocaleCard from "./LocaleCard";

export function localeHomeMetadata(lang: Lang): Metadata {
  const t = UI[lang];
  return {
    title: { absolute: `${SITE_NAME} — ${t.heroTitle}` },
    description: t.siteDescription,
    alternates: {
      canonical: `${SITE_URL}/${lang}/`,
      languages: { fr: "/", en: "/en/", it: "/it/", de: "/de/", es: "/es/", "x-default": "/" },
    },
    openGraph: { title: `${SITE_NAME} — ${t.heroTitle}`, description: t.siteDescription, url: `${SITE_URL}/${lang}/` },
  };
}

// Accueil d'une version étrangère : tous les articles traduits, les plus
// récents d'abord — chaque nouvel article traduit y apparaît au build suivant.
// En anglais, s'y ajoutent les guides anglais historiques (migrés de
// WordPress, servis à la racine).
export default function LocaleHome({ lang }: { lang: Lang }) {
  const t = UI[lang];
  const posts = getTranslatedPosts(lang);
  const dejaListes = new Set(posts.map((p) => p.frSlug));
  const historiques =
    lang === "en"
      ? getAllPosts().filter((p) => p.locale === "en" && ![...legacyEnglish()].some(([fr, en]) => en === p.slug && dejaListes.has(fr)))
      : [];
  const rubriques = localizedCategories(lang).filter((c) => posts.some((p) => localizedCategory(lang, p.category)?.slug === c.slug));
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: SITE_NAME,
          url: `${SITE_URL}/${lang}/`,
          inLanguage: LANG_META[lang].intl,
          description: t.siteDescription,
        }}
      />
      <section className="hp-section" style={{ paddingTop: 24 }}>
        <p className="hp-eyebrow">
          <span className="hp-dot" aria-hidden="true" />
          {SITE_NAME}
        </p>
        <h1>{t.heroTitle}</h1>
        <p className="hp-lead">{t.heroLead}</p>
        {rubriques.length > 0 ? (
          <nav aria-label={t.themes} style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 16 }}>
            {rubriques.map((c) => (
              <a key={c.slug} className="chip" href={c.url}>
                {c.title}
              </a>
            ))}
          </nav>
        ) : null}
      </section>

      <section className="hp-section" id="latest">
        <div className="hp-head">
          <h2>{t.latest}</h2>
        </div>
        <p>{t.latestIntro}</p>
        {posts.length > 0 ? (
          <div className="hp-grid">
            {posts.map((p) => (
              <LocaleCard key={p.slug} post={p} href={p.url} lang={lang} />
            ))}
          </div>
        ) : (
          <p className="hp-empty">{t.emptyCategory}</p>
        )}
      </section>

      {historiques.length > 0 ? (
        <section className="hp-section">
          <div className="hp-head">
            <h2>{t.englishArchive}</h2>
          </div>
          <div className="hp-grid">
            {historiques.map((p) => (
              <LocaleCard key={p.slug} post={p} href={`/${p.slug}/`} lang={lang} />
            ))}
          </div>
        </section>
      ) : null}
    </>
  );
}
