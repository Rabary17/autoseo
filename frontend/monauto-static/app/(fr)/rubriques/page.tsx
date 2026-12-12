import type { Metadata } from "next";
import { SECTIONS, categoryUrl } from "@/lib/categories";
import { getAllPosts } from "@/lib/posts";
import Breadcrumbs from "@/components/Breadcrumbs";
import PostCard from "@/components/PostCard";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Toutes les rubriques",
  description: "Toutes les rubriques du site, groupées par thème.",
  path: "/rubriques/",
});

// Les grandes rubriques et leurs catégories — gabarit techno-play
// (2026-12-12). Chaque rubrique a une ancre (/rubriques/#<rubrique>), cible
// du menu principal ; ses 3 derniers articles sont affichés.
export default function RubriquesPage() {
  const posts = getAllPosts().filter((p) => p.locale === "fr");
  return (
    <div className="container hub">
      <Breadcrumbs items={[{ name: "Accueil", href: "/" }, { name: "Rubriques", href: "/rubriques/" }]} />
      <header className="hub-header">
        <h1>Toutes les rubriques</h1>
        <p className="lead">Choisissez une rubrique, puis une catégorie : chacune rassemble ses guides, du plus récent au plus ancien.</p>
      </header>
      {SECTIONS.map((section) => {
        const articles = posts.filter((p) => section.categories.some((c) => c.slug === p.category));
        return (
          <section key={section.slug} id={section.slug} className="hub-section section-anchor">
            <h2>{section.name}</h2>
            <ul className="locale-themes">
              {section.categories.map((c) => (
                <li key={c.slug}>
                  <a className="btn btn--secondary" href={categoryUrl(c)}>
                    {c.title}
                  </a>
                </li>
              ))}
            </ul>
            {articles.length > 0 ? (
              <div className="article-grid" style={{ marginTop: 24 }}>
                {articles.slice(0, 3).map((p) => (
                  <PostCard key={p.slug} post={p} />
                ))}
              </div>
            ) : null}
          </section>
        );
      })}
    </div>
  );
}
