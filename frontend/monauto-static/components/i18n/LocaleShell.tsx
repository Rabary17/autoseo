import type { Metadata } from "next";
import { SITE_NAME, SITE_URL, SOCIAL_LINKS } from "@/lib/site";
import { UI, LANG_META, localizedCategories, localizedCategory, type Lang } from "@/lib/i18n";
import { getTranslatedPosts } from "@/lib/translations";
import LanguageSwitcher from "./LanguageSwitcher";
import "../../app/globals.css";

// Mise en page racine des versions étrangères (/en/, /it/, /de/, /es/) :
// mêmes styles, même en-tête et même pied de page que la version française
// (app/(fr)/layout.tsx), avec <html lang> et libellés de la langue.
export function localeMetadata(lang: Lang): Metadata {
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: `${SITE_NAME} — ${UI[lang].heroTitle}`, template: `%s — ${SITE_NAME}` },
    description: UI[lang].siteDescription,
    openGraph: { siteName: SITE_NAME, locale: LANG_META[lang].ogLocale, type: "website" },
  };
}

export default function LocaleShell({ lang, children }: { lang: Lang; children: React.ReactNode }) {
  const t = UI[lang];
  const posts = getTranslatedPosts(lang);
  // Menu : seulement les rubriques qui ont des articles dans cette langue.
  const rubriques = localizedCategories(lang).filter((c) => posts.some((p) => localizedCategory(lang, p.category)?.slug === c.slug));
  const year = new Date().getFullYear();
  return (
    <html lang={lang}>
      <body>
        <header className="appbar">
          <a className="appbar__logo" href={`/${lang}/`} aria-label={`${SITE_NAME} — ${t.home}`}>
            <img className="appbar__brand" src="/logo.png" alt={SITE_NAME} width={343} height={28} />
          </a>
          <nav className="appbar__nav" aria-label={t.mainNav}>
            {rubriques.slice(0, 4).map((c) => (
              <a key={c.slug} className="chip" href={c.url}>
                {c.title}
              </a>
            ))}
          </nav>
          <LanguageSwitcher current={lang} />
        </header>
        <main className="wrap" style={{ paddingTop: 20 }}>
          {children}
        </main>
        <footer className="footer">
          <div className="wrap">
            <div className="footer__cols">
              <div>
                <img className="footer__brand" src="/logo-dark.png" alt={SITE_NAME} width={392} height={32} />
                <p style={{ color: "rgba(255,255,255,.7)", maxWidth: "38ch", margin: "0 0 14px" }}>{t.siteDescription}</p>
                {SOCIAL_LINKS.length > 0 && (
                  <div className="footer__social">
                    {SOCIAL_LINKS.map((s) => (
                      <a key={s.label} href={s.url} target="_blank" rel="noopener noreferrer" aria-label={s.label}>
                        {s.label[0]}
                      </a>
                    ))}
                  </div>
                )}
              </div>
              <div>
                <h2>{t.themes}</h2>
                <ul>
                  {rubriques.map((c) => (
                    <li key={c.slug}>
                      <a href={c.url}>{c.title}</a>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h2>{t.theMedia}</h2>
                <ul>
                  <li>
                    <a href="/a-propos/" hrefLang="fr">
                      {t.about} {t.frenchOnly}
                    </a>
                  </li>
                </ul>
              </div>
            </div>
            <p className="footer__legal">
              © {year} {SITE_NAME} — {t.rights}
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
