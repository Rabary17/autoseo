import type { Metadata } from "next";
import { SITE_NAME, SITE_URL, SOCIAL_LINKS } from "@/lib/site";
import { UI, LANG_META, localizedCategories, localizedCategory, type Lang } from "@/lib/i18n";
import { getTranslatedPosts } from "@/lib/translations";
import LanguageSwitcher from "./LanguageSwitcher";
import { bricolage, inter } from "@/lib/fonts";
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
    <html lang={lang} className={`${bricolage.variable} ${inter.variable}`}>
      <body>
        <header className="site-header">
          <div className="container">
            <a className="site-logo" href={`/${lang}/`} aria-label={`${SITE_NAME}, ${t.home}`}>
              {/* eslint-disable-next-line @next/next/no-img-element -- export statique */}
              <img className="site-logo__brand" src="/logo.png" alt={SITE_NAME} width={343} height={28} />
            </a>
            <nav className="site-nav" aria-label={t.mainNav}>
              {rubriques.slice(0, 6).map((c) => (
                <a key={c.slug} href={c.url}>
                  {c.title}
                </a>
              ))}
            </nav>
            <LanguageSwitcher current={lang} />
          </div>
        </header>

        <main>{children}</main>

        <footer className="site-footer">
          <div className="container">
            <div className="footer-grid">
              <div>
                <a className="site-logo site-logo--footer" href={`/${lang}/`} aria-label={`${SITE_NAME}, ${t.home}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element -- export statique */}
                  <img className="site-logo__brand" src="/logo.png" alt={SITE_NAME} width={343} height={28} />
                </a>
                <p className="footer-tagline">{t.siteDescription}</p>
              </div>
              {rubriques.length > 0 ? (
                <nav aria-label={t.themes}>
                  <span className="footer-heading">{t.themes}</span>
                  <div className="footer-links">
                    {rubriques.map((c) => (
                      <a key={c.slug} href={c.url}>
                        {c.title}
                      </a>
                    ))}
                  </div>
                </nav>
              ) : null}
              <nav aria-label={t.theMedia}>
                <span className="footer-heading">{t.theMedia}</span>
                <div className="footer-links">
                  <a href="/a-propos/" hrefLang="fr">
                    {t.about} <small>{t.frenchOnly}</small>
                  </a>
                </div>
              </nav>
              {SOCIAL_LINKS.length > 0 ? (
                <nav aria-label="Social">
                  <span className="footer-heading">Social</span>
                  <div className="footer-links">
                    {SOCIAL_LINKS.map((s) => (
                      <a key={s.url} href={s.url} target="_blank" rel="noopener noreferrer me">
                        {s.label}
                      </a>
                    ))}
                  </div>
                </nav>
              ) : null}
            </div>
            <p className="footer-bottom">
              © {year} {SITE_NAME} — {t.rights}
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
