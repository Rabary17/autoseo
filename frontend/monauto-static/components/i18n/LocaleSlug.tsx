import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SITE_URL, SITE_NAME } from "@/lib/site";
import { resolveCoverImage } from "@/lib/posts";
import { resolveAuthor, authorUrl } from "@/lib/authors";
import { articleSchema, faqSchema } from "@/lib/schema";
import { UI, LANG_META, formatDateLang, localizedCategory, localizedCategoryBySlug, localizedCategories, type Lang } from "@/lib/i18n";
import { getTranslatedPost, getTranslatedPosts, versionsOf, hreflangOf } from "@/lib/translations";
import JsonLd from "@/components/JsonLd";
import LocaleCard from "./LocaleCard";
import ArticleLanguages from "./ArticleLanguages";

// Segment /<langue>/<slug>/ : un article traduit, ou une rubrique traduite.

function extraireFaq(html: string): { question: string; answer: string }[] {
  const bloc = html.match(
    /<h2[^>]*>\s*(?:FAQ|Frequently asked questions|Domande frequenti|Häufige Fragen|Häufig gestellte Fragen|Preguntas frecuentes)[^<]*<\/h2>([\s\S]*?)(?=<h2|$)/i
  );
  if (!bloc) return [];
  const texte = (x: string) => x.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  return [...bloc[1].matchAll(/<h3[^>]*>([\s\S]*?)<\/h3>([\s\S]*?)(?=<h3|$)/g)]
    .map((m) => ({ question: texte(m[1]), answer: texte(m[2]) }))
    .filter((q) => q.question && q.answer);
}

export function localeSlugParams(lang: Lang) {
  const posts = getTranslatedPosts(lang).map((p) => p.slug);
  const rubriques = localizedCategories(lang).map((c) => c.slug);
  const clash = posts.filter((s) => rubriques.includes(s));
  if (clash.length) throw new Error(`[${lang}] slug d'article identique à une rubrique : ${clash.join(", ")}`);
  return [...posts, ...rubriques].map((slug) => ({ slug }));
}

export function localeSlugMetadata(lang: Lang, slug: string): Metadata {
  const rubrique = localizedCategoryBySlug(lang, slug);
  if (rubrique) {
    return {
      title: rubrique.title,
      description: `${rubrique.title} — ${SITE_NAME}`,
      alternates: { canonical: `${SITE_URL}${rubrique.url}` },
      robots: { index: false, follow: true },
    };
  }
  const post = getTranslatedPost(lang, slug);
  if (!post) return {};
  const cover = resolveCoverImage(post);
  const url = `${SITE_URL}${post.url}`;
  return {
    title: post.title,
    description: post.description,
    alternates: { canonical: url, languages: hreflangOf(versionsOf(post.frSlug)) },
    openGraph: {
      title: `${post.title} — ${SITE_NAME}`,
      description: post.description,
      url,
      siteName: SITE_NAME,
      locale: LANG_META[lang].ogLocale,
      type: "article",
      ...(cover.src ? { images: [/^https?:/.test(cover.src) ? cover.src : `${SITE_URL}${cover.src}`] } : {}),
    },
  };
}

export default function LocaleSlug({ lang, slug }: { lang: Lang; slug: string }) {
  const t = UI[lang];

  const rubrique = localizedCategoryBySlug(lang, slug);
  if (rubrique) {
    const posts = getTranslatedPosts(lang).filter((p) => localizedCategory(lang, p.category)?.slug === rubrique.slug);
    return (
      <section className="hp-section" style={{ paddingTop: 24 }}>
        <h1>{rubrique.title}</h1>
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
    );
  }

  const post = getTranslatedPost(lang, slug);
  if (!post) notFound();

  const cover = resolveCoverImage(post);
  const author = post.author ? resolveAuthor(post.author) : undefined;
  const categorie = localizedCategory(lang, post.category);
  const faq = extraireFaq(post.contentHtml);
  const pageUrl = `${SITE_URL}${post.url}`;
  const related = getTranslatedPosts(lang)
    .filter((p) => p.slug !== post.slug && categorie && localizedCategory(lang, p.category)?.slug === categorie.slug)
    .slice(0, 3);

  return (
    <article>
      <JsonLd
        data={{
          ...articleSchema(post),
          "@id": `${pageUrl}#article`,
          url: pageUrl,
          mainEntityOfPage: { "@id": pageUrl },
          ...(categorie ? { articleSection: categorie.title } : {}),
          inLanguage: LANG_META[lang].intl,
          translationOfWork: { "@id": `${SITE_URL}/${post.frSlug}/#article` },
        }}
      />
      {faq.length > 0 ? <JsonLd data={faqSchema(faq)} /> : null}
      <div className="article__head">
        {categorie && (
          <a className="eyebrow" href={categorie.url}>
            {categorie.title}
          </a>
        )}
        <h1 className="article__title">{post.title}</h1>
        <div className="article__byline">
          {author?.image && <img className="avatar" src={author.image} alt={author.name} />}
          <span>
            {author && (
              <>
                {t.by} <a href={authorUrl(author)}>{author.name}</a>
              </>
            )}
            {author && post.date && <span aria-hidden="true"> · </span>}
            {post.date && <time dateTime={post.date}>{formatDateLang(post.date, lang)}</time>}
            {post.updated && post.updated !== post.date && (
              <>
                <span aria-hidden="true"> · </span>
                {t.updatedOn} <time dateTime={post.updated}>{formatDateLang(post.updated, lang)}</time>
              </>
            )}
          </span>
        </div>
        <ArticleLanguages current={lang} versions={versionsOf(post.frSlug)} />
      </div>
      {cover.src && (
        <div className="article__hero">
          <img src={cover.src} alt={post.imageAlt || post.title} />
        </div>
      )}
      <div className="prose" dangerouslySetInnerHTML={{ __html: post.contentHtml }} />
      <p className="translation-note">{t.translationNote}</p>
      {author && (
        <div className="author-box">
          {author.image && <img className="avatar" src={author.image} alt={author.name} />}
          <div>
            <p className="author-box__name">{author.name}</p>
            <a className="author-box__link" href={authorUrl(author)}>
              {t.aboutAuthor} {t.frenchOnly}
            </a>
          </div>
        </div>
      )}
      {related.length > 0 ? (
        <section className="hp-section">
          <div className="hp-head">
            <h2>{t.readAlso}</h2>
          </div>
          <div className="hp-grid">
            {related.map((p) => (
              <LocaleCard key={p.slug} post={p} href={p.url} lang={lang} />
            ))}
          </div>
        </section>
      ) : null}
    </article>
  );
}
