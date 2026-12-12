import PostCard from "@/components/PostCard";
import Breadcrumbs from "@/components/Breadcrumbs";
import type { Metadata } from "next";
import { getAllPosts } from "@/lib/posts";
import { SITE_NAME } from "@/lib/site";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Blog : tous les articles auto et mobilité",
  description: `Tous les articles ${SITE_NAME} : entretien, pannes, marques, essais, démarches.`,
  path: "/blog/",
});

// Archive de tous les articles — gabarit techno-play (2026-12-12).
export default function BlogPage() {
  const posts = getAllPosts().filter((p) => p.locale === "fr");
  return (
    <div className="container hub">
      <Breadcrumbs items={[{ name: "Accueil", href: "/" }, { name: "Blog", href: "/blog/" }]} />
      <header className="hub-header">
        <h1>Blog</h1>
        <p className="lead">Tous nos articles, du plus récent au plus ancien.</p>
      </header>
      <section className="hub-section">
        <div className="article-grid">
          {posts.map((post) => (
            <PostCard key={post.slug} post={post} />
          ))}
        </div>
      </section>
    </div>
  );
}
