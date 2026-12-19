// Rédaction du site — source de vérité pour l'encart auteur, la page
// /auteur/<slug>/ et le JSON-LD Person. Généré depuis
// config/niches/auto-mobilite/niche.json (6 personas A-F) lors de la
// migration WordPress → Markdown (2026-11-20) — ces 6 auteurs existaient déjà
// côté WordPress (comptes /wp/v2/users), ce fichier en devient la seule
// source de vérité côté site. `expertise` dérivé des silos assignés à chaque
// auteur dans niche.json.
export interface AuthorSocial {
  label: string;
  url: string;
}

export interface Author {
  slug: string;
  name: string;
  initials: string;
  role: string;
  /** Photo de profil carrée, sous public/ — déjà présente (migrée depuis
   * frontend/monauto/public/authors/). */
  image?: string;
  /** "organization" = signature collective (pas une personne) — voir lib/schema.ts. */
  kind?: "person" | "organization";
  shortBio: string;
  bio: string[];
  expertise: string[];
  socials: AuthorSocial[];
}

export const AUTHORS: Author[] = [
  {
    slug: "andrianina-rabarivelo",
    name: "Andrianina RABARIVELO",
    initials: "AR",
    role: "Rédacteur en chef",
    image: "/authors/andrianina-rabarivelo.webp",
    shortBio:
      "Rédacteur en chef du site, Andrianina RABARIVELO est développeur et responsable technique. Il fixe la ligne éditoriale et veille à ce que chaque article réponde à une vraie question de lecteur.",
    bio: [
      "Andrianina RABARIVELO est le rédacteur en chef du site. Développeur et responsable technique, il conçoit les automatisations éditoriales et fixe la ligne de la rédaction.",
      "Son critère, simple et sans pitié : un bon article se juge à une seule chose — est-ce que tu as réglé ton problème à la fin ?",
    ],
    expertise: ["Ligne éditoriale", "Automatisation"],
    socials: [],
  },
  {
    // Signature collective (décision du 2026-12-19) : les six profils d'auteurs
    // d'origine étaient des personas inventés (biographies et photos fictives).
    // Les consignes des évaluateurs de Google classent une information trompeuse
    // sur l'auteur comme un signe de très faible qualité ; on signe donc
    // honnêtement, sans personne inventée. Ne pas recréer de profil fictif ici.
    slug: "la-redaction",
    name: "La rédaction",
    initials: "LR",
    role: "Rédaction de TechCars",
    kind: "organization",
    shortBio:
      "Les articles signés « La rédaction » sont préparés par l'équipe de TechCars avec des outils d'écriture assistée par IA, sous la responsabilité du rédacteur en chef.",
    bio: [
      "Les articles signés « La rédaction » sont préparés par l'équipe de TechCars avec des outils d'écriture assistée par IA, sous la responsabilité du rédacteur en chef.",
      "Une erreur, une information dépassée ? Écris-nous via la page Contact : on corrige et on date la mise à jour.",
    ],
    expertise: ["Auto & mobilité"],
    socials: [],
  },
];

export const DEFAULT_AUTHOR_SLUG = "andrianina-rabarivelo";
// Signature par défaut d'un article sans auteur connu (anciens slugs de personas compris).
export const REDACTION_SLUG = "la-redaction";

export function getAuthor(slug: string | undefined): Author | undefined {
  return AUTHORS.find((a) => a.slug === slug);
}

export function resolveAuthor(value: string | undefined): Author {
  const bySlug = getAuthor(value);
  if (bySlug) return bySlug;
  const byName = AUTHORS.find((a) => a.name.toLowerCase() === value?.trim().toLowerCase());
  return byName ?? (getAuthor(REDACTION_SLUG) as Author);
}

export function authorUrl(author: Author) {
  return `/auteur/${author.slug}/`;
}
