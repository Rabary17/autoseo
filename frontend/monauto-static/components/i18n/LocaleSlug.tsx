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
import Breadcrumbs from "@/components/Breadcrumbs";
import AuthorAvatar from "@/components/AuthorAvatar";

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
  const home = { name: t.home, href: `/${lang}/` };

  const rubrique = localizedCategoryBySlug(lang, slug);
  if (rubrique) {
    const posts = getTranslatedPosts(lang).filter((p) => localizedCategory(lang, p.category)?.slug === rubrique.slug);
    return (
      <div className="container hub">
        <Breadcrumbs items={[home, { name: rubrique.title, href: rubrique.url }]} label={t.mainNav} />
        <header className="hub-header">
          <h1>{rubrique.title}</h1>
        </header>
        <section className="hub-section">
          {posts.length > 0 ? (
            <div className="article-grid">
              {posts.map((p) => (
                <LocaleCard key={p.slug} post={p} href={p.url} lang={lang} />
              ))}
            </div>
          ) : (
            <p className="empty-state">{t.emptyCategory}</p>
          )}
        </section>
      </div>
    );
  }

  const post = getTranslatedPost(lang, slug);
  if (!post) notFound();

  const cover = resolveCoverImage(post);
  const author = post.author ? resolveAuthor(post.author) : undefined;
  const categorie = localizedCategory(lang, post.category);
  const faq = extraireFaq(post.contentHtml);
  const pageUrl = `${SITE_URL}${post.url}`;
  const autres = getTranslatedPosts(lang).filter((p) => p.slug !== post.slug);
  const related = categorie ? autres.filter((p) => localizedCategory(lang, p.category)?.slug === categorie.slug).slice(0, 3) : [];
  const recents = autres.slice(0, 6);
  const crumbs = [home];
  if (categorie) crumbs.push({ name: categorie.title, href: categorie.url });
  crumbs.push({ name: post.title, href: post.url });

  return (
    <div className="page">
      <Breadcrumbs items={crumbs} label={t.mainNav} />
      <div className="post-layout">
        <div className="post-main">
          <article className="post-content">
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
            {categorie ? (
              <a className="tag" href={categorie.url}>
                {categorie.title}
              </a>
            ) : null}
            <h1>{post.title}</h1>
            <p className="post-meta">
              {author ? (
                <>
                  {t.by} <a href={authorUrl(author)}>{author.name}</a>
                </>
              ) : null}
              {author && post.date ? <span aria-hidden="true"> · </span> : null}
              {post.date ? <time dateTime={post.date}>{formatDateLang(post.date, lang)}</time> : null}
              {post.updated && post.updated !== post.date ? (
                <>
                  <span aria-hidden="true"> · </span>
                  {t.updatedOn} <time dateTime={post.updated}>{formatDateLang(post.updated, lang)}</time>
                </>
              ) : null}
            </p>
            <ArticleLanguages current={lang} versions={versionsOf(post.frSlug)} />
            {cover.src ? (
              // eslint-disable-next-line @next/next/no-img-element -- export statique
              <img className="post-hero-image" src={cover.src} alt={post.imageAlt || post.title} width={1200} height={630} fetchPriority="high" />
            ) : null}
            <div dangerouslySetInnerHTML={{ __html: post.contentHtml }} />
            <p className="translation-note">{t.translationNote}</p>
          </article>

          {author ? (
            <aside className="author-box" aria-label={t.aboutAuthor}>
              <AuthorAvatar author={author} size={72} />
              <div className="author-box__body">
                <span className="author-box__eyebrow">{t.aboutAuthor}</span>
                <h2 className="author-box__name">
                  <a href={authorUrl(author)}>{author.name}</a>
                </h2>
                <p className="author-box__role">{SITE_NAME}</p>
              </div>
            </aside>
          ) : null}

          {related.length > 0 ? (
            <section className="related">
              <h2>{t.readAlso}</h2>
              <div className="article-grid">
                {related.map((p) => (
                  <LocaleCard key={p.slug} post={p} href={p.url} lang={lang} />
                ))}
              </div>
            </section>
          ) : null}
        </div>

        {recents.length > 0 ? (
          <aside className="post-sidebar" aria-labelledby="recent-articles">
            <h2 id="recent-articles">{t.latest}</h2>
            <ol className="recent-list">
              {recents.map((p) => {
                const c = resolveCoverImage(p);
                const cat = localizedCategory(lang, p.category);
                return (
                  <li key={p.slug} className="recent-item">
                    {c.src ? (
                      <a className="recent-item__thumb" href={p.url} tabIndex={-1} aria-hidden="true">
                        {/* eslint-disable-next-line @next/next/no-img-element -- export statique */}
                        <img src={c.src} alt="" width={160} height={90} loading="lazy" />
                      </a>
                    ) : null}
                    <div className="recent-item__corps">
                      {cat ? (
                        <a className="recent-item__tag" href={cat.url}>
                          {cat.title}
                        </a>
                      ) : null}
                      <a className="recent-item__titre" href={p.url}>
                        {p.title}
                      </a>
                      <time dateTime={p.date}>{formatDateLang(p.date, lang)}</time>
                    </div>
                  </li>
                );
              })}
            </ol>
          </aside>
        ) : null}
      </div>
    </div>
  );
}
