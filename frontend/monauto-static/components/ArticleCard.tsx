// Carte d'article — gabarit techno-play (accueil, archives, pages auteur,
// versions étrangères). Données déjà résolues par l'appelant : la même carte
// sert au français et aux traductions.
export default function ArticleCard({
  href,
  title,
  description,
  image,
  tag,
  date,
  dateLabel,
  author,
  byLabel = "Par",
}: {
  href: string;
  title: string;
  description?: string;
  image?: { src: string; alt: string };
  tag?: string;
  date?: string;
  dateLabel?: string;
  author?: { name: string; href: string };
  byLabel?: string;
}) {
  return (
    <article className="card article-card">
      {image ? (
        // eslint-disable-next-line @next/next/no-img-element -- export statique
        <img className="article-card__image" src={image.src} alt={image.alt} width={1200} height={630} loading="lazy" />
      ) : null}
      <div className="article-card__body">
        {tag ? <span className="tag">{tag}</span> : null}
        <h3>
          <a href={href}>{title}</a>
        </h3>
        {description ? <p className="article-card__excerpt">{description}</p> : null}
        <div className="article-card__meta">
          {author ? (
            <span>
              {byLabel} <a href={author.href}>{author.name}</a>
            </span>
          ) : null}
          {author && date ? <span aria-hidden="true">·</span> : null}
          {date ? <time dateTime={date}>{dateLabel ?? date}</time> : null}
        </div>
      </div>
    </article>
  );
}
