import ArticleCard from "@/components/ArticleCard";
import { resolveCoverImage, type Post } from "@/lib/posts";
import { getCategory } from "@/lib/categories";
import { resolveAuthor, authorUrl } from "@/lib/authors";
import { formatDate } from "@/lib/format";

/** Carte d'un article français (accueil, blog, rubriques, auteur). */
export default function PostCard({ post }: { post: Post }) {
  const cover = resolveCoverImage(post);
  const author = post.author ? resolveAuthor(post.author) : undefined;
  return (
    <ArticleCard
      href={`/${post.slug}/`}
      title={post.title}
      description={post.description}
      image={cover.src ? { src: cover.src, alt: cover.alt } : undefined}
      tag={getCategory(post.category)?.title}
      date={post.date}
      dateLabel={post.date ? formatDate(post.date) : undefined}
      author={author ? { name: author.name, href: authorUrl(author) } : undefined}
    />
  );
}
