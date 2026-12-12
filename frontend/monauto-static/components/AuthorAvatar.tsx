import type { Author } from "@/lib/authors";

export default function AuthorAvatar({ author, size }: { author: Author; size: number }) {
  if (author.image) {
    // eslint-disable-next-line @next/next/no-img-element -- export statique
    return <img className="author-avatar" src={author.image} alt={author.name} width={size} height={size} loading="lazy" />;
  }
  return (
    <span className="author-avatar author-avatar--initials" style={{ width: size, height: size }} aria-hidden="true">
      {author.initials}
    </span>
  );
}
