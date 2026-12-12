import { notFound } from "next/navigation";
import type { Metadata } from "next";
import PostCard from "@/components/PostCard";
import Breadcrumbs from "@/components/Breadcrumbs";
import { getPostsByCategory } from "@/lib/posts";
import { CATEGORIES, getCategory, categoryUrl, SECTIONS, sectionUrl } from "@/lib/categories";
import { pageMetadata } from "@/lib/seo";

export function generateStaticParams() {
  return CATEGORIES.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const categorie = getCategory(slug);
  if (!categorie) return {};
  return pageMetadata({
    title: categorie.title,
    description: `${categorie.title} : les articles de la rubrique ${categorie.section} sur techcars.`,
    path: `/categorie/${categorie.slug}/`,
  });
}

// Archive d'une catégorie — gabarit techno-play (2026-12-12).
export default async function CategoriePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const categorie = getCategory(slug);
  if (!categorie) notFound();
  const posts = getPostsByCategory(categorie.slug).filter((p) => p.locale === "fr");
  const section = SECTIONS.find((s) => s.name === categorie.section);
  const crumbs = [{ name: "Accueil", href: "/" }];
  if (section) crumbs.push({ name: section.name, href: sectionUrl(section) });
  crumbs.push({ name: categorie.title, href: categoryUrl(categorie) });

  return (
    <div className="container hub">
      <Breadcrumbs items={crumbs} />
      <header className="hub-header">
        <p className="kicker">{categorie.section}</p>
        <h1>{categorie.title}</h1>
      </header>
      <section className="hub-section">
        {posts.length > 0 ? (
          <div className="article-grid">
            {posts.map((post) => (
              <PostCard key={post.slug} post={post} />
            ))}
          </div>
        ) : (
          <p className="empty-state">Les prochains articles de cette rubrique arrivent bientôt.</p>
        )}
      </section>
    </div>
  );
}
