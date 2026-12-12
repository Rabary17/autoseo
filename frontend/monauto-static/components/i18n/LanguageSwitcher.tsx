import { ALL_LANGS, LANG_META, homeUrl, type AnyLang } from "@/lib/i18n";

// Sélecteur de langue de l'en-tête (menu compact « FR ▾ ») : mène à l'accueil
// de chaque version. Sur une page d'article, ArticleLanguages mène
// directement à la traduction de l'article.
export default function LanguageSwitcher({ current }: { current: AnyLang }) {
  return (
    <details className="lang-menu">
      <summary aria-label={`Langue : ${LANG_META[current].name}`}>{current.toUpperCase()}</summary>
      <ul className="lang-menu__panel">
        {ALL_LANGS.map((lang) => (
          <li key={lang}>
            {lang === current ? (
              <span aria-current="true" lang={lang}>
                {LANG_META[lang].name}
              </span>
            ) : (
              <a href={homeUrl(lang)} hrefLang={lang} lang={lang}>
                {LANG_META[lang].name}
              </a>
            )}
          </li>
        ))}
      </ul>
    </details>
  );
}
