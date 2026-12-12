// Traductions des articles (EN / IT / DE / ES) : content/i18n/<langue>/<slug>.md.
//
// Un fichier de traduction ne porte que le texte traduit (titre, titre SEO,
// description, texte alternatif de l'image, corps) et le slug de l'article
// français d'origine (`translationOf`). Tout le reste — date, auteur, thème,
// image, sources — vient de l'article français, lu au build : une seule
// source de vérité, et une traduction n'est publiée que si l'original l'est
// (même règle de date que lib/posts.ts).
//
// Produites par scripts/i18n/traduire.js (à la main ou par l'autopilote).
import fs from "fs";
import path from "path";
import matter from "gray-matter";
import { marked } from "marked";
import { getPostBySlug, type Post } from "./posts";
import { ALL_LANGS, LANGS, type AnyLang, type Lang } from "./i18n";
import { SITE_URL } from "./site";

const I18N_DIR = path.join(process.cwd(), "content", "i18n");

export type LocalizedPost = Post & {
  lang: Lang;
  /** Slug de l'article français d'origine. */
  frSlug: string;
  /** URL relative de la traduction, ex. /en/what-is-an-ai-agent/ */
  url: string;
};

type Index = Map<Lang, Map<string, LocalizedPost>>;
let cache: Index | null = null;

function lireTraductions(): Index {
  if (cache) return cache;
  const index: Index = new Map();
  for (const lang of LANGS) {
    const parSlug = new Map<string, LocalizedPost>();
    const dossier = path.join(I18N_DIR, lang);
    if (fs.existsSync(dossier)) {
      for (const fichier of fs.readdirSync(dossier).filter((f) => f.endsWith(".md"))) {
        const slug = fichier.replace(/\.md$/, "");
        const { data, content } = matter(fs.readFileSync(path.join(dossier, fichier), "utf8"));
        const frSlug = String(data.translationOf ?? "");
        const original = frSlug ? getPostBySlug(frSlug) : undefined;
        if (!original || original.locale !== "fr") continue; // original absent
        parSlug.set(slug, {
          ...original,
          title: String(data.title ?? original.title),
          description: String(data.description ?? original.description),
          imageAlt: data.imageAlt ? String(data.imageAlt) : undefined,
          locale: "fr", // champ hérité de lib/posts.ts (langue d'origine), sans effet ici
          contentHtml: marked.parse(content, { async: false }) as string,
          slug,
          lang,
          frSlug,
          url: `/${lang}/${slug}/`,
        });
      }
    }
    index.set(lang, parSlug);
  }
  // Liens internes : un lien vers un article français traduit dans cette
  // langue pointe vers sa traduction ; les autres restent vers le français.
  for (const [lang, parSlug] of index) {
    const versTraduction = new Map([...parSlug.values()].map((p) => [p.frSlug, p.url]));
    if (lang === "en") for (const [fr, en] of legacyEnglish()) if (!versTraduction.has(fr)) versTraduction.set(fr, `/${en}/`);
    for (const post of parSlug.values()) {
      post.contentHtml = localiserLiens(post.contentHtml, versTraduction);
    }
    index.set(lang, parSlug);
  }
  cache = index;
  return index;
}

function localiserLiens(html: string, versTraduction: Map<string, string>): string {
  const hote = SITE_URL.replace(/^https?:\/\//, "").replace(/^www\./, "");
  const re = new RegExp(`href="(?:https?://(?:www\\.)?${hote.replace(/\./g, "\\.")})?/([a-z0-9-]+)/?(#[^"]*)?"`, "g");
  return html.replace(re, (tout, slug: string, ancre?: string) => {
    const cible = versTraduction.get(slug);
    return cible ? `href="${cible}${ancre ?? ""}"` : tout;
  });
}

/** Traductions publiées d'une langue, de la plus récente à la plus ancienne (date de l'original). */
export function getTranslatedPosts(lang: Lang): LocalizedPost[] {
  return [...(lireTraductions().get(lang)?.values() ?? [])].sort((a, b) => (a.date < b.date ? 1 : -1));
}

export function getTranslatedPost(lang: Lang, slug: string): LocalizedPost | undefined {
  return lireTraductions().get(lang)?.get(slug);
}

// Articles anglais historiques (migrés de WordPress, servis à la racine) :
// ils tiennent lieu de version EN de leur original français — pas de
// nouvelle traduction EN pour ceux-là (voir content/i18n/legacy-en.json).
let legacyCache: Map<string, string> | null = null;
export function legacyEnglish(): Map<string, string> {
  if (legacyCache) return legacyCache;
  const fichier = path.join(I18N_DIR, "legacy-en.json");
  const brut = fs.existsSync(fichier) ? JSON.parse(fs.readFileSync(fichier, "utf8")).articles ?? {} : {};
  legacyCache = new Map(
    Object.entries(brut as Record<string, string>).filter(([fr, en]) => getPostBySlug(fr) && getPostBySlug(en)?.locale === "en")
  );
  return legacyCache;
}

/** Slug français d'un article anglais historique (undefined sinon). */
export function frenchOfLegacy(enSlug: string): string | undefined {
  for (const [fr, en] of legacyEnglish()) if (en === enSlug) return fr;
  return undefined;
}

/** URL de chaque version disponible d'un article, à partir de son slug français. */
export function versionsOf(frSlug: string): Partial<Record<AnyLang, string>> {
  const versions: Partial<Record<AnyLang, string>> = {};
  if (getPostBySlug(frSlug)) versions.fr = `/${frSlug}/`;
  const historique = legacyEnglish().get(frSlug);
  if (historique) versions.en = `/${historique}/`;
  for (const lang of LANGS) {
    for (const post of lireTraductions().get(lang)?.values() ?? []) {
      if (post.frSlug === frSlug) versions[lang] = post.url;
    }
  }
  return versions;
}

/** Bloc `alternates.languages` (hreflang) pour les métadonnées Next.js. */
export function hreflangOf(versions: Partial<Record<AnyLang, string>>): Record<string, string> | undefined {
  const langues: Record<string, string> = {};
  for (const lang of ALL_LANGS) {
    const url = versions[lang];
    if (url) langues[lang] = url;
  }
  if (Object.keys(langues).length < 2) return undefined;
  if (versions.fr) langues["x-default"] = versions.fr;
  return langues;
}
