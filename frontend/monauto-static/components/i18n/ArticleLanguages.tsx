import { ALL_LANGS, LANG_META, UI, type AnyLang } from "@/lib/i18n";

// « Disponible aussi en » : liens vers les autres versions du même article.
// Rien n'est affiché si l'article n'existe que dans une langue.
export default function ArticleLanguages({
  current,
  versions,
}: {
  current: AnyLang;
  versions: Partial<Record<AnyLang, string>>;
}) {
  const autres = ALL_LANGS.filter((l) => l !== current && versions[l]);
  if (autres.length === 0) return null;
  const libelle = current === "fr" ? "Aussi disponible en" : UI[current].readIn;
  return (
    <p className="article-langs">
      <span>{current === "fr" ? `${libelle} :` : `${libelle}:`}</span>{" "}
      {autres.map((lang, i) => (
        <span key={lang}>
          {i > 0 ? " · " : null}
          <a href={versions[lang]} hrefLang={lang} lang={lang}>
            {LANG_META[lang].name}
          </a>
        </span>
      ))}
    </p>
  );
}
