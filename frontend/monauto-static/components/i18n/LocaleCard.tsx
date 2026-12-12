import ArticleCard from "@/components/ArticleCard";
import { resolveCoverImage, type Post } from "@/lib/posts";
import { resolveAuthor, authorUrl } from "@/lib/authors";
import { UI, formatDateLang, localizedCategory, type Lang } from "@/lib/i18n";

// Carte d'article pour les versions étrangères (même gabarit que le français).
export default function LocaleCard({ post, href, lang }: { post: Post; href: string; lang: Lang }) {
  const cover = resolveCoverImage(post);
  const author = post.author ? resolveAuthor(post.author) : undefined;
  return (
    <ArticleCard
      href={href}
      title={post.title}
      description={post.description}
      image={cover.src ? { src: cover.src, alt: post.imageAlt || post.title } : undefined}
      tag={localizedCategory(lang, post.category)?.title}
      date={post.date}
      dateLabel={post.date ? formatDateLang(post.date, lang) : undefined}
      author={author ? { name: author.name, href: authorUrl(author) } : undefined}
      byLabel={UI[lang].by}
    />
  );
}
