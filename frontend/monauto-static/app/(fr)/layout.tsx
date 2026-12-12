import type { Metadata } from "next";
import "../globals.css";
import JsonLd from "@/components/JsonLd";
import LanguageSwitcher from "@/components/i18n/LanguageSwitcher";
import { homepageSchema } from "@/lib/schema";
import { SITE_NAME, SITE_URL, SITE_DESCRIPTION, SOCIAL_LINKS, SITE_LEGAL } from "@/lib/site";
import { SECTIONS, MENU_SECTIONS, sectionUrl } from "@/lib/categories";
import { bricolage, inter } from "@/lib/fonts";

// Gabarit repris de techno-play.com (2026-12-12) : en-tête collant avec les
// grandes rubriques, pied de page en colonnes ; identité techcars (logo, rouge).
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${SITE_NAME} — Le média expert de l'auto et de la mobilité`, template: `%s — ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
};

const INFO_LINKS = [
  { label: "Blog", href: "/blog/" },
  { label: "Toutes les rubriques", href: "/rubriques/" },
  { label: "À propos", href: "/a-propos/" },
];

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const menu = SECTIONS.filter((s) => MENU_SECTIONS.includes(s.name));
  return (
    <html lang="fr" className={`${bricolage.variable} ${inter.variable}`}>
      <body>
        <JsonLd data={homepageSchema()} />
        <header className="site-header">
          <div className="container">
            <a className="site-logo" href="/" aria-label={`${SITE_NAME}, accueil`}>
              {/* eslint-disable-next-line @next/next/no-img-element -- export statique */}
              <img className="site-logo__brand" src="/logo.png" alt={SITE_NAME} width={343} height={28} />
            </a>
            <nav className="site-nav" aria-label="Navigation principale">
              {menu.map((s) => (
                <a key={s.slug} href={sectionUrl(s)}>
                  {s.short}
                </a>
              ))}
              <a href="/blog/">Blog</a>
            </nav>
            <LanguageSwitcher current="fr" />
          </div>
        </header>

        <main>{children}</main>

        <footer className="site-footer">
          <div className="container">
            <div className="footer-grid">
              <div>
                <a className="site-logo site-logo--footer" href="/" aria-label={`${SITE_NAME}, accueil`}>
                  {/* eslint-disable-next-line @next/next/no-img-element -- export statique */}
                  <img className="site-logo__brand" src="/logo.png" alt={SITE_NAME} width={343} height={28} />
                </a>
                <p className="footer-tagline">{SITE_DESCRIPTION}</p>
              </div>
              <nav aria-label="Rubriques">
                <span className="footer-heading">Rubriques</span>
                <div className="footer-links">
                  {SECTIONS.map((s) => (
                    <a key={s.slug} href={sectionUrl(s)}>
                      {s.name}
                    </a>
                  ))}
                </div>
              </nav>
              <nav aria-label="Le média">
                <span className="footer-heading">Le média</span>
                <div className="footer-links">
                  {INFO_LINKS.map((l) => (
                    <a key={l.href} href={l.href}>
                      {l.label}
                    </a>
                  ))}
                  <a href={`mailto:${SITE_LEGAL.contactEmail}`}>Contact</a>
                </div>
              </nav>
              {SOCIAL_LINKS.length > 0 && (
                <nav aria-label="Réseaux sociaux">
                  <span className="footer-heading">Nous suivre</span>
                  <div className="footer-links">
                    {SOCIAL_LINKS.map((s) => (
                      <a key={s.url} href={s.url} target="_blank" rel="noopener noreferrer me">
                        {s.label}
                      </a>
                    ))}
                  </div>
                </nav>
              )}
            </div>
            <p className="footer-bottom">
              © {new Date().getFullYear()} {SITE_NAME}, un média édité par {SITE_LEGAL.legalName} ({SITE_LEGAL.addressLocality},{" "}
              {SITE_LEGAL.addressCountry}). Tous droits réservés.
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
