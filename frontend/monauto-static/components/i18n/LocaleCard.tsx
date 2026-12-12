import Card from "@/components/Card";
import { resolveCoverImage, type Post } from "@/lib/posts";
import { resolveAuthor, authorUrl } from "@/lib/authors";
import { formatDateLang, localizedCategory, type Lang } from "@/lib/i18n";

// Carte d'article pour les versions étrangères (même composant Card que le français).
export default function LocaleCard({ post, href, lang }: { post: Post; href: string; lang: Lang }) {
  const cover = resolveCoverImage(post);
  const author = post.author ? resolveAuthor(post.author) : undefined;
  return (
    <Card
      href={href}
      title={post.title}
      eyebrow={localizedCategory(lang, post.category)?.title}
      image={cover.src ? { src: cover.src, alt: post.imageAlt || post.title } : undefined}
      meta={
        <>
          <time dateTime={post.date}>{formatDateLang(post.date, lang)}</time>
          {author && (
            <>
              {" · "}
              <a href={authorUrl(author)}>{author.name}</a>
            </>
          )}
        </>
      }
    />
  );
}
