import PostCard from "@/components/PostCard";
import AuthorAvatar from "@/components/AuthorAvatar";
import { getAllPosts, resolveCoverImage } from "@/lib/posts";
import { SECTIONS, sectionUrl } from "@/lib/categories";
import { AUTHORS, authorUrl } from "@/lib/authors";
import { pageMetadata } from "@/lib/seo";
import { SITE_DESCRIPTION, SITE_URL } from "@/lib/site";

// Accueil — gabarit techno-play (2026-12-12) : hero en deux colonnes, tuiles
// des rubriques (photo du dernier article de chacune), derniers articles,
// engagements de la rédaction, équipe.
export const metadata = {
  ...pageMetadata({ title: "Le média expert de l'auto et de la mobilité", description: SITE_DESCRIPTION, path: "/" }),
  // Titre d'accueil inchangé (marque + promesse), hors gabarit « %s — techcars ».
  title: { absolute: `techcars — Le média expert de l'auto et de la mobilité` },
  // hreflang : l'accueil français et ses équivalents étrangers (lib/i18n.ts).
  alternates: {
    canonical: `${SITE_URL}/`,
    languages: { fr: "/", en: "/en/", it: "/it/", de: "/de/", es: "/es/", "x-default": "/" },
  },
};

const ENGAGEMENTS = [
  {
    titre: "Une expertise réelle",
    texte: "Des articles rédigés par des spécialistes de la mécanique, des essais et des démarches auto, chacun dans son domaine.",
  },
  {
    titre: "Des sources vérifiées",
    texte: "Constructeurs, textes officiels, publications techniques : chaque chiffre a une origine, jamais de contenu inventé.",
  },
  {
    titre: "Des articles datés et tenus à jour",
    texte: "Prix, règles et démarches changent : la date de mise à jour figure sur chaque article.",
  },
];

const Check = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M20 6 9 17l-5-5" />
  </svg>
);

export default function HomePage() {
  const posts = getAllPosts().filter((p) => p.locale === "fr");
  const rubriques = SECTIONS.map((s) => {
    const articles = posts.filter((p) => s.categories.some((c) => c.slug === p.category));
    return { section: s, articles, cover: articles.map((p) => resolveCoverImage(p)).find((c) => c.src) };
  }).filter((r) => r.articles.length > 0);
  const redaction = AUTHORS.filter((a) => posts.some((p) => p.author === a.slug));

  return (
    <>
      <section className="container hero hero--split">
        <div className="hero__text">
          <div className="hero-eyebrow">
            <span className="dot" aria-hidden="true" />
            <span>Auto &amp; mobilité</span>
          </div>
          <h1>
            L&apos;auto et la mobilité, <span className="brand">expliquées simplement</span>
          </h1>
          <p className="lead">
            Entretien, pannes, coûts réels, camping-cars, utilitaires, électrique, démarches : des guides vérifiés,
            sourcés et tenus à jour par une rédaction identifiée.
          </p>
          <div className="hero-actions">
            <a className="btn btn--primary" href="#rubriques">
              Choisir une rubrique
            </a>
            <a className="btn btn--secondary" href="#derniers-articles">
              Lire les derniers articles
            </a>
          </div>
          <ul className="hero-proof">
            <li>
              <Check />
              Des sources citées et datées
            </li>
            <li>
              <Check />
              Des chiffres et des prix réels
            </li>
            <li>
              <Check />
              Gratuit, sans inscription
            </li>
          </ul>
        </div>
        <figure className="hero__visual">
          {/* eslint-disable-next-line @next/next/no-img-element -- export statique */}
          <img
            src="/images/accueil-hero-1920.webp"
            srcSet="/images/accueil-hero-800.webp 800w, /images/accueil-hero-1920.webp 1920w"
            sizes="(min-width: 960px) 45vw, 100vw"
            width={1920}
            height={1440}
            alt="Auto et mobilité"
            fetchPriority="high"
          />
        </figure>
      </section>

      <section id="rubriques" className="home-section trends-section" aria-labelledby="rubriques-titre">
        <div className="container">
          <p className="kicker">{rubriques.length} rubriques</p>
          <h2 id="rubriques-titre">Que cherchez-vous ?</h2>
          <p className="section-intro">Choisissez une rubrique : chacune regroupe ses guides, du plus récent au plus ancien.</p>
          <ul className="trend-grid trend-grid--themes">
            {rubriques.map(({ section, articles, cover }) => (
              <li key={section.slug} className={`trend-tile${cover?.src ? "" : " trend-tile--noimg"}`}>
                {cover?.src ? (
                  // eslint-disable-next-line @next/next/no-img-element -- export statique
                  <img src={cover.src} alt="" loading="lazy" decoding="async" />
                ) : null}
                <div className="trend-tile__body">
                  <span className="trend-tile__tag">
                    {articles.length} article{articles.length > 1 ? "s" : ""}
                  </span>
                  <h3>
                    <a href={sectionUrl(section)}>{section.name}</a>
                  </h3>
                  <p className="trend-tile__example">{articles[0].title}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="derniers-articles" className="home-section">
        <div className="container">
          <h2>Les derniers articles</h2>
          <p className="section-intro">
            Chaque article commence par l&apos;essentiel, puis détaille chiffres, démarches et pièges à éviter.
          </p>
          {posts.length === 0 ? (
            <p className="empty-state">Les prochains articles arrivent bientôt.</p>
          ) : (
            <div className="article-grid">
              {posts.slice(0, 9).map((post) => (
                <PostCard key={post.slug} post={post} />
              ))}
            </div>
          )}
          <p style={{ marginTop: 24 }}>
            <a className="btn btn--secondary" href="/blog/">
              Tous les articles
            </a>
          </p>
        </div>
      </section>

      <section className="engagements-section">
        <div className="container">
          <p className="kicker">Notre méthode</p>
          <h2>Pourquoi techcars</h2>
          <p className="section-intro">Trois règles suivies dans chaque article, pour que vous puissiez vous fier à ce que vous lisez.</p>
          <ul className="promise-grid">
            {ENGAGEMENTS.map((e) => (
              <li key={e.titre} className="card promise-card">
                <h3>{e.titre}</h3>
                <p>{e.texte}</p>
              </li>
            ))}
          </ul>
          <div className="promise-actions">
            <a className="btn btn--primary" href="/a-propos/">
              Qui sommes-nous
            </a>
          </div>
        </div>
      </section>

      {redaction.length > 0 ? (
        <section className="home-section">
          <div className="container">
            <h2>La rédaction</h2>
            <p className="section-intro">Chaque article est confié à la personne dont c&apos;est le domaine.</p>
            <ul className="team-grid">
              {redaction.map((author) => (
                <li key={author.slug} className="card team-card">
                  <AuthorAvatar author={author} size={80} />
                  <h3>
                    <a href={authorUrl(author)}>{author.name}</a>
                  </h3>
                  <p className="team-card__role">{author.role}</p>
                  <p className="team-card__topics">{author.expertise.slice(0, 2).join(" · ")}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}
    </>
  );
}
