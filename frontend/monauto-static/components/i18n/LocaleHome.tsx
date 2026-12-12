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
      <section className="container hero hero--split">
        <div className="hero__text">
          <div className="hero-eyebrow">
            <span className="dot" aria-hidden="true" />
            <span>{SITE_NAME}</span>
          </div>
          <h1>{t.heroTitle}</h1>
          <p className="lead">{t.heroLead}</p>
          {rubriques.length > 0 ? (
            <div className="hero-actions">
              {rubriques.slice(0, 3).map((c) => (
                <a key={c.slug} className="btn btn--secondary" href={c.url}>
                  {c.title}
                </a>
              ))}
            </div>
          ) : null}
        </div>
        <figure className="hero__visual">
          {/* eslint-disable-next-line @next/next/no-img-element -- export statique */}
          <img
            src="/images/accueil-hero-1920.webp"
            srcSet="/images/accueil-hero-800.webp 800w, /images/accueil-hero-1920.webp 1920w"
            sizes="(min-width: 960px) 45vw, 100vw"
            width={1920}
            height={1440}
            alt=""
            fetchPriority="high"
          />
        </figure>
      </section>

      <section id="latest" className="home-section">
        <div className="container">
          <h2>{t.latest}</h2>
          <p className="section-intro">{t.latestIntro}</p>
          {posts.length > 0 ? (
            <div className="article-grid">
              {posts.map((p) => (
                <LocaleCard key={p.slug} post={p} href={p.url} lang={lang} />
              ))}
            </div>
          ) : (
            <p className="empty-state">{t.emptyCategory}</p>
          )}
        </div>
      </section>

      {historiques.length > 0 ? (
        <section className="home-section">
          <div className="container">
            <h2>{t.englishArchive}</h2>
            <div className="article-grid">
              {historiques.map((p) => (
                <LocaleCard key={p.slug} post={p} href={`/${p.slug}/`} lang={lang} />
              ))}
            </div>
          </div>
        </section>
      ) : null}
    </>
  );
}
