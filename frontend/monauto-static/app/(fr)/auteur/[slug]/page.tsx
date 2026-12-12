import { notFound } from "next/navigation";
import type { Metadata } from "next";
import PostCard from "@/components/PostCard";
import Breadcrumbs from "@/components/Breadcrumbs";
import AuthorAvatar from "@/components/AuthorAvatar";
import { AUTHORS, getAuthor } from "@/lib/authors";
import { getPostsByAuthor } from "@/lib/posts";
import { profilePageSchema } from "@/lib/schema";
import { pageMetadata } from "@/lib/seo";
import JsonLd from "@/components/JsonLd";

export function generateStaticParams() {
  return AUTHORS.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const author = getAuthor(slug);
  if (!author) return {};
  return pageMetadata({
    title: `Articles de ${author.name}`,
    description: author.shortBio,
    path: `/auteur/${author.slug}/`,
  });
}

// Page auteur — gabarit techno-play (2026-12-12).
export default async function AuthorPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const author = getAuthor(slug);
  if (!author) notFound();
  const posts = getPostsByAuthor(author.slug).filter((p) => p.locale === "fr");

  return (
    <div className="container hub">
      <JsonLd data={profilePageSchema(author)} />
      <Breadcrumbs items={[{ name: "Accueil", href: "/" }, { name: author.name, href: `/auteur/${author.slug}/` }]} />
      <header className="author-header">
        <AuthorAvatar author={author} size={96} />
        <div>
          <h1>{author.name}</h1>
          <p className="author-header__role">{author.role}</p>
        </div>
      </header>
      <div className="post-content" style={{ marginTop: 24 }}>
        {author.bio.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </div>
      <section className="hub-section">
        <h2>Articles de {author.name}</h2>
        {posts.length > 0 ? (
          <div className="article-grid">
            {posts.map((post) => (
              <PostCard key={post.slug} post={post} />
            ))}
          </div>
        ) : (
          <p className="empty-state">Aucun article publié pour l&apos;instant.</p>
        )}
      </section>
    </div>
  );
}
