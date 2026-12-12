import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getAllPosts, getPostBySlug, getAllHubs, getHubBySlug, resolveCoverImage, extraireFaq } from "@/lib/posts";
import { resolveAuthor, authorUrl } from "@/lib/authors";
import { getCategory, categoryUrl, SECTIONS, sectionUrl } from "@/lib/categories";
import Breadcrumbs from "@/components/Breadcrumbs";
import PostCard from "@/components/PostCard";
import AuthorAvatar from "@/components/AuthorAvatar";
import type { Post } from "@/lib/posts";
import { articleSchema, faqSchema } from "@/lib/schema";
import JsonLd from "@/components/JsonLd";
import { formatDate } from "@/lib/format";
import { pageMetadata } from "@/lib/seo";
import { versionsOf, hreflangOf, frenchOfLegacy } from "@/lib/translations";
import ArticleLanguages from "@/components/i18n/ArticleLanguages";

export function generateStaticParams() {
  const slugsPosts = getAllPosts().map((p) => ({ slug: p.slug }));
  const slugsHubs = getAllHubs().map((h) => ({ slug: h.slug }));
  return [...slugsPosts, ...slugsHubs];
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  if (post) {
    const meta = pageMetadata({
      title: post.title,
      description: post.description,
      path: `/${post.slug}/`,
      type: "article",
      image: resolveCoverImage(post).src,
    });
    // hreflang : versions traduites (ou, pour un article anglais historique, son original français).
    const frSlug = post.locale === "en" ? frenchOfLegacy(post.slug) : post.slug;
    const languages = frSlug ? hreflangOf(versionsOf(frSlug)) : undefined;
    return languages ? { ...meta, alternates: { ...meta.alternates, languages } } : meta;
  }
  const hub = getHubBySlug(slug);
  if (hub)
    return pageMetadata({
      title: hub.title,
      description: hub.description,
      path: `/${hub.slug}/`,
      image: resolveCoverImage(hub).src,
    });
  return {};
}

// Gabarit article repris de techno-play.com (2026-12-12) : fil d'Ariane,
// colonne de lecture + colonne « Articles récents », encadré auteur, articles liés.
function Sidebar({ items }: { items: Post[] }) {
  if (items.length === 0) return null;
  return (
    <aside className="post-sidebar" aria-labelledby="articles-recents">
      <h2 id="articles-recents">Articles récents</h2>
      <ol className="recent-list">
        {items.map((p) => {
          const c = resolveCoverImage(p);
          const cat = getCategory(p.category);
          return (
            <li key={p.slug} className="recent-item">
              {c.src ? (
                <a className="recent-item__thumb" href={`/${p.slug}/`} tabIndex={-1} aria-hidden="true">
                  {/* eslint-disable-next-line @next/next/no-img-element -- export statique */}
                  <img src={c.src} alt="" width={160} height={90} loading="lazy" />
                </a>
              ) : null}
              <div className="recent-item__corps">
                {cat ? (
                  <a className="recent-item__tag" href={categoryUrl(cat)}>
                    {cat.title}
                  </a>
                ) : null}
                <a className="recent-item__titre" href={`/${p.slug}/`}>
                  {p.title}
                </a>
                {p.date ? <time dateTime={p.date}>{formatDate(p.date)}</time> : null}
              </div>
            </li>
          );
        })}
      </ol>
    </aside>
  );
}

export default async function ItemPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const recents = getAllPosts().filter((p) => p.locale === "fr" && p.slug !== slug).slice(0, 6);

  const post = getPostBySlug(slug);
  if (post) {
    const cover = resolveCoverImage(post);
    const author = post.author ? resolveAuthor(post.author) : undefined;
    const categorie = post.category ? getCategory(post.category) : undefined;
    const section = categorie ? SECTIONS.find((s) => s.name === categorie.section) : undefined;
    const faq = extraireFaq(post.contentHtml);
    const accueil = post.locale === "en" ? { name: "Home", href: "/en/" } : { name: "Accueil", href: "/" };
    const crumbs = [accueil];
    if (section && post.locale === "fr") crumbs.push({ name: section.name, href: sectionUrl(section) });
    if (categorie && post.locale === "fr") crumbs.push({ name: categorie.title, href: categoryUrl(categorie) });
    crumbs.push({ name: post.title, href: `/${post.slug}/` });
    const related = categorie
      ? getAllPosts()
          .filter((p) => p.locale === post.locale && p.slug !== post.slug && p.category === post.category)
          .slice(0, 3)
      : [];
    const en = post.locale === "en";

    return (
      <div className="page">
        <Breadcrumbs items={crumbs} label={en ? "Breadcrumb" : "Fil d'Ariane"} />
        <div className="post-layout">
          <div className="post-main">
            <article className="post-content">
              <JsonLd data={articleSchema(post)} />
              {faq.length > 0 ? <JsonLd data={faqSchema(faq)} /> : null}
              {categorie && !en ? (
                <a className="tag" href={categoryUrl(categorie)}>
                  {categorie.title}
                </a>
              ) : null}
              <h1>{post.title}</h1>
              <p className="post-meta">
                {author ? (
                  <>
                    {en ? "By" : "Par"} <a href={authorUrl(author)}>{author.name}</a>
                    {author.role && !en ? <>, {author.role.toLowerCase()}</> : null}
                  </>
                ) : null}
                {author && post.date ? <span aria-hidden="true"> · </span> : null}
                {post.date ? <time dateTime={post.date}>{formatDate(post.date)}</time> : null}
                {post.updated && post.updated !== post.date ? (
                  <>
                    <span aria-hidden="true"> · </span>
                    {en ? "updated on" : "mis à jour le"} <time dateTime={post.updated}>{formatDate(post.updated)}</time>
                  </>
                ) : null}
              </p>
              {post.locale === "fr" ? (
                <ArticleLanguages current="fr" versions={versionsOf(post.slug)} />
              ) : frenchOfLegacy(post.slug) ? (
                <ArticleLanguages current="en" versions={versionsOf(frenchOfLegacy(post.slug)!)} />
              ) : null}
              {cover.src ? (
                // eslint-disable-next-line @next/next/no-img-element -- export statique
                <img className="post-hero-image" src={cover.src} alt={cover.alt} width={1200} height={630} fetchPriority="high" />
              ) : null}
              <div dangerouslySetInnerHTML={{ __html: post.contentHtml }} />
            </article>

            {author ? (
              <aside className="author-box" aria-label={en ? "About the author" : "À propos de l'auteur"}>
                <AuthorAvatar author={author} size={72} />
                <div className="author-box__body">
                  <span className="author-box__eyebrow">{en ? "About the author" : "À propos de l'auteur"}</span>
                  <h2 className="author-box__name">
                    <a href={authorUrl(author)}>{author.name}</a>
                  </h2>
                  <p className="author-box__role">{author.role}, techcars</p>
                  {!en ? <p className="author-box__bio">{author.shortBio}</p> : null}
                </div>
              </aside>
            ) : null}

            {related.length > 0 ? (
              <section className="related">
                <h2>{en ? "Read also" : "À lire aussi"}</h2>
                <div className="article-grid">
                  {related.map((p) => (
                    <PostCard key={p.slug} post={p} />
                  ))}
                </div>
              </section>
            ) : null}
          </div>
          {!en ? <Sidebar items={recents} /> : null}
        </div>
      </div>
    );
  }

  const hub = getHubBySlug(slug);
  if (hub) {
    const cover = resolveCoverImage(hub);
    const crumbs = [{ name: hub.locale === "en" ? "Home" : "Accueil", href: hub.locale === "en" ? "/en/" : "/" }];
    if (hub.parentSlug) {
      const parent = getHubBySlug(hub.parentSlug);
      if (parent) crumbs.push({ name: parent.title, href: `/${parent.slug}/` });
    }
    crumbs.push({ name: hub.title, href: `/${hub.slug}/` });
    return (
      <div className="page">
        <Breadcrumbs items={crumbs} />
        <div className="post-layout">
          <div className="post-main">
            <article className="post-content post-content--hub">
              <h1>{hub.title}</h1>
              {cover.src ? (
                // eslint-disable-next-line @next/next/no-img-element -- export statique
                <img className="post-hero-image" src={cover.src} alt={cover.alt} width={1200} height={630} fetchPriority="high" />
              ) : null}
              <div dangerouslySetInnerHTML={{ __html: hub.contentHtml }} />
            </article>
          </div>
          {hub.locale === "fr" ? <Sidebar items={recents} /> : null}
        </div>
      </div>
    );
  }

  notFound();
}
