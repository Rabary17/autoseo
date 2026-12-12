#!/usr/bin/env node
// Traduction des articles français en EN / IT / DE / ES (voir lib/i18n.ts et
// lib/translations.ts). Écrit content/i18n/<langue>/<slug-traduit>.md : le
// texte traduit + `translationOf` (slug français). Date, auteur, thème, image
// et sources restent ceux de l'original (lus au build).
//
// Usage :
//   node scripts/i18n/traduire.js --slugs slug-a,slug-b [--langs en,de] [--force]
//   node scripts/i18n/traduire.js --manquants [--depuis AAAA-MM-JJ] [--max 5]
//   node scripts/i18n/traduire.js --fichier content/i18n/a-traduire.txt [--manquants --depuis AAAA-MM-JJ]
//
//   --slugs      articles français à traduire (nom du fichier sans .md)
//   --fichier    liste d'articles à traduire, un slug par ligne (# = commentaire)
//   --manquants  tous les articles français qui n'ont pas encore toutes leurs traductions
//   --depuis     avec --manquants : seulement les articles datés de ce jour ou après
//   --max        avec --manquants : nombre maximal d'articles traités
//   --langs      sous-ensemble de langues (défaut : en,it,de,es)
//   --force      retraduit même si la traduction existe déjà
//
// Appel au modèle : CLI Claude Code authentifiée par l'abonnement
// (CLAUDE_CODE_OAUTH_TOKEN) — jamais l'API.
//
// techcars : les articles anglais historiques (content/i18n/legacy-en.json)
// comptent comme traduction EN existante ; seuls les articles français
// (pas wp_locale: "en") sont traduits.
"use strict";
const fs = require("fs");
const path = require("path");
const matter = require("gray-matter");
const { spawnSync } = require("child_process");

// Règle : les traductions passent TOUJOURS par l'abonnement Claude
// (CLI Claude Code + CLAUDE_CODE_OAUTH_TOKEN), jamais par l'API payante.
delete process.env.ANTHROPIC_API_KEY;
const MODELE_PAR_DEFAUT = process.env.GENERATION_MODEL || "claude-sonnet-5-5";

/** Appel à la CLI Claude Code en mode headless (prompt par stdin). */
async function appelBrut({ model, messages }) {
  const res = spawnSync("claude", ["-p", "--output-format", "json", "--model", model], {
    input: messages[0].content,
    encoding: "utf8",
    maxBuffer: 50 * 1024 * 1024,
  });
  if (res.error) throw new Error(`Échec du lancement de la CLI claude : ${res.error.message}`);
  if (res.status !== 0) throw new Error(`claude -p a échoué (code ${res.status}) : ${res.stderr}`);
  const data = JSON.parse(res.stdout);
  if (data.is_error) throw new Error(`claude -p : ${data.result || "erreur inconnue"}`);
  return data.result || "";
}

const ROOT = path.join(__dirname, "..", "..");
const POSTS_DIR = path.join(ROOT, "content", "posts");
const I18N_DIR = path.join(ROOT, "content", "i18n");
const LANGS = ["en", "it", "de", "es"];

// Réglages propres au site (seule partie à adapter d'un site à l'autre).
const SITE = {
  nom: "techcars",
  sujet: "cars and mobility in France (maintenance, costs, vans, motorhomes, electric and hybrid cars, bikes, car sharing, paperwork)",
  registre:
    "The French text addresses the reader formally (« vous »). Keep a professional, polite register: English 'you', Italian 'Lei', German 'Sie', Spanish 'usted'. Use the standard automotive vocabulary of each language; keep French official names (e.g. carte grise, Crit'Air, ANTS) in French the first time, followed by a short explanation.",
};

const NOMS = { en: "English", it: "Italian", de: "German", es: "Spanish (Spain)" };

function slugify(s) {
  return String(s)
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/ß/g, "ss")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 80)
    .replace(/-$/, "");
}

/** Slugs réservés aux pages de thème traduites (lib/i18n.ts) : un article ne peut pas les prendre. */
function slugsReserves() {
  const src = fs.readFileSync(path.join(ROOT, "lib", "i18n.ts"), "utf8");
  return new Set([...src.matchAll(/\{\s*slug:\s*"([^"]+)",\s*title:/g)].map((m) => m[1]));
}

/** Index des traductions existantes : langue → (slug français → slug traduit). */
function indexTraductions() {
  const index = {};
  const legacy = path.join(I18N_DIR, "legacy-en.json");
  const historiques = fs.existsSync(legacy) ? JSON.parse(fs.readFileSync(legacy, "utf8")).articles || {} : {};
  for (const lang of LANGS) {
    index[lang] = new Map(lang === "en" ? Object.entries(historiques) : []);
    const dossier = path.join(I18N_DIR, lang);
    if (!fs.existsSync(dossier)) continue;
    for (const f of fs.readdirSync(dossier).filter((f) => f.endsWith(".md"))) {
      const { data } = matter(fs.readFileSync(path.join(dossier, f), "utf8"));
      if (data.translationOf) index[lang].set(String(data.translationOf), f.replace(/\.md$/, ""));
    }
  }
  return index;
}

function consigne(lang, fm, corps) {
  return `You are a professional translator for ${SITE.nom}, a French website about ${SITE.sujet}.
Translate the French article below into ${NOMS[lang]} for native readers. It must read as if it had been written directly in ${NOMS[lang]}: natural phrasing, idiomatic headings, no calques.

Rules:
- ${SITE.registre}
- Translate EVERYTHING the reader sees, including headings, lists, tables, FAQ questions, and the text inside the boxes (for example « TL;DR », « L'essentiel », « Attention »).
- Keep the Markdown structure exactly: same headings (same levels, same order), same lists, same tables, same bold/italic.
- Keep every HTML tag and attribute exactly as it is (<div class="essentiel">, <div class="exemple">, <div class="attention">, <div class="lexique">, etc.), with the same blank lines inside them. Never translate class names.
- Keep every link URL exactly as it is (internal French links are converted automatically); translate only the link text.
- Keep facts, figures, prices, dates, product and brand names. Do not add or remove information. When the text refers to French rules, laws, prices or institutions, keep them and make it clear they apply in France (e.g. "in France"), without inventing local equivalents.
- Do not add any comment, note or translator remark.

Answer with EXACTLY this format, nothing before or after:
---META---
{"title": "...", "seoTitle": "...", "description": "...", "imageAlt": "...", "slug": "..."}
---BODY---
(the translated Markdown body)

META fields: "title" = the translated H1 (keep it a reader's question if the French is one); "seoTitle" = SEO title, 60 characters max; "description" = meta description, 155 characters max; "imageAlt" = translated image alt text${fm.imageAlt ? "" : " (empty string if none)"}; "slug" = a short, natural ${NOMS[lang]} URL slug with the main search keyword (lowercase, hyphens, ASCII only, 3 to 7 words).

FRENCH TITLE: ${fm.title}
FRENCH SEO TITLE: ${fm.seoTitle || fm.title}
FRENCH DESCRIPTION: ${fm.description}
FRENCH IMAGE ALT: ${fm.imageAlt || ""}

FRENCH BODY:
${corps}`;
}

function analyser(reponse) {
  const m = reponse.match(/---META---\s*([\s\S]*?)\s*---BODY---\s*([\s\S]*)$/);
  if (!m) throw new Error("format de réponse inattendu (---META--- / ---BODY--- absents)");
  const jsonBrut = m[1].replace(/^```(?:json)?\s*|\s*```$/g, "");
  const meta = JSON.parse(jsonBrut);
  let corps = m[2].trim().replace(/^```(?:markdown|md)?\s*\n|\n```\s*$/g, "").trim();
  for (const champ of ["title", "description", "slug"]) {
    if (!meta[champ] || typeof meta[champ] !== "string") throw new Error(`champ META manquant : ${champ}`);
  }
  return { meta, corps };
}

/** Contrôles de structure : rien ne doit être perdu ni ajouté en route. */
function verifier(source, traduit) {
  const compter = (txt, re) => (txt.match(re) || []).length;
  const controles = [
    ["titres ##", /^##\s/gm],
    ["titres ###", /^###\s/gm],
    ["<div", /<div\b/g],
    ["</div>", /<\/div>/g],
    ["liens", /\]\(/g],
  ];
  const ecarts = [];
  for (const [nom, re] of controles) {
    const a = compter(source, re);
    const b = compter(traduit, re);
    if (a !== b) ecarts.push(`${nom} ${a}→${b}`);
  }
  const ratio = traduit.length / Math.max(1, source.length);
  if (ratio < 0.6 || ratio > 1.7) ecarts.push(`longueur ×${ratio.toFixed(2)}`);
  if (/---META---|---BODY---/.test(traduit)) ecarts.push("balises de format dans le corps");
  return ecarts;
}

function q(v) {
  return JSON.stringify(String(v));
}

async function traduireUn(slugFr, lang, { index, reserves, force }) {
  const fichierFr = path.join(POSTS_DIR, `${slugFr}.md`);
  if (!fs.existsSync(fichierFr)) throw new Error(`article français introuvable : ${slugFr}`);
  const { data: fm, content } = matter(fs.readFileSync(fichierFr, "utf8"));
  if (fm.wp_locale === "en") throw new Error(`${slugFr} est un article anglais, pas un original français`);
  const existant = index[lang].get(slugFr);
  if (existant && !force) return { statut: "déjà traduit", slug: existant };
  if (existant && fs.existsSync(path.join(POSTS_DIR, `${existant}.md`))) {
    return { statut: "version anglaise historique", slug: existant };
  }

  let derniereErreur;
  for (let essai = 1; essai <= 2; essai++) {
    try {
      const reponse = await appelBrut({
        model: MODELE_PAR_DEFAUT,
        messages: [{ role: "user", content: consigne(lang, fm, content.trim()) }],
      });
      const { meta, corps } = analyser(reponse);
      const ecarts = verifier(content, corps);
      if (ecarts.length) throw new Error(`structure différente de l'original : ${ecarts.join(", ")}`);

      // Slug : celui proposé, rendu unique dans la langue et distinct des thèmes.
      const dossier = path.join(I18N_DIR, lang);
      fs.mkdirSync(dossier, { recursive: true });
      let slug = existant || slugify(meta.slug) || slugify(meta.title);
      if (!existant) {
        const base = slug;
        let n = 2;
        while (reserves.has(slug) || fs.existsSync(path.join(dossier, `${slug}.md`))) slug = `${base}-${n++}`;
      }
      const lignes = [
        "---",
        `title: ${q(meta.title)}`,
        meta.seoTitle ? `seoTitle: ${q(meta.seoTitle.slice(0, 70))}` : null,
        `description: ${q(meta.description)}`,
        meta.imageAlt ? `imageAlt: ${q(meta.imageAlt)}` : null,
        `translationOf: ${q(slugFr)}`,
        `lang: ${q(lang)}`,
        `translatedAt: ${q(new Date().toISOString().slice(0, 10))}`,
        `model: ${q(MODELE_PAR_DEFAUT)}`,
        "---",
        "",
        corps,
        "",
      ].filter((l) => l !== null);
      fs.writeFileSync(path.join(dossier, `${slug}.md`), lignes.join("\n"));
      index[lang].set(slugFr, slug);
      return { statut: existant ? "retraduit" : "traduit", slug };
    } catch (e) {
      derniereErreur = e;
      console.warn(`  [${lang}] ${slugFr} — essai ${essai} échoué : ${e.message}`);
    }
  }
  throw derniereErreur;
}

/**
 * Traduit une liste d'articles français dans les langues demandées.
 * Utilisée par la ligne de commande et par l'autopilote (scripts/seo/run-pipeline.js).
 * Ne lève pas d'erreur : renvoie le bilan (une traduction ratée ne bloque pas la publication).
 */
async function traduireArticles(slugs, { langs = LANGS, force = false } = {}) {
  const index = indexTraductions();
  const reserves = slugsReserves();
  const bilan = [];
  for (const slugFr of slugs) {
    for (const lang of langs) {
      try {
        const r = await traduireUn(slugFr, lang, { index, reserves, force });
        console.log(`  [${lang}] ${slugFr} → ${r.slug} (${r.statut})`);
        bilan.push({ slugFr, lang, ok: true, ...r });
      } catch (e) {
        console.error(`  [${lang}] ${slugFr} — ÉCHEC : ${e.message}`);
        bilan.push({ slugFr, lang, ok: false, erreur: e.message });
      }
    }
  }
  return bilan;
}

/** Articles français auxquels il manque au moins une traduction. */
function articlesSansTraduction({ depuis, langs = LANGS } = {}) {
  const index = indexTraductions();
  return fs
    .readdirSync(POSTS_DIR)
    .filter((f) => f.endsWith(".md"))
    .map((f) => {
      const { data } = matter(fs.readFileSync(path.join(POSTS_DIR, f), "utf8"));
      return { slug: f.replace(/\.md$/, ""), date: String(data.date || ""), locale: data.wp_locale || "fr" };
    })
    .filter((a) => a.locale === "fr")
    .filter((a) => !depuis || a.date >= depuis)
    .filter((a) => langs.some((l) => !index[l].has(a.slug)))
    .sort((a, b) => (a.date < b.date ? 1 : -1))
    .map((a) => a.slug);
}

module.exports = { traduireArticles, articlesSansTraduction, LANGS };

if (require.main === module) {
  (async () => {
    const args = process.argv.slice(2);
    const val = (nom) => {
      const i = args.indexOf(nom);
      return i >= 0 ? args[i + 1] : undefined;
    };
    const langs = val("--langs") ? val("--langs").split(",").map((s) => s.trim()) : LANGS;
    const inconnues = langs.filter((l) => !LANGS.includes(l));
    if (inconnues.length) throw new Error(`langue(s) inconnue(s) : ${inconnues.join(", ")}`);
    let slugs = [];
    if (val("--slugs")) slugs.push(...val("--slugs").split(",").map((s) => s.trim()).filter(Boolean));
    if (val("--fichier")) {
      const fichier = path.resolve(ROOT, val("--fichier"));
      if (fs.existsSync(fichier)) {
        slugs.push(
          ...fs
            .readFileSync(fichier, "utf8")
            .split(/\r?\n/)
            .map((l) => l.replace(/#.*/, "").trim())
            .filter(Boolean)
        );
      }
    }
    if (args.includes("--manquants")) {
      let manquants = articlesSansTraduction({ depuis: val("--depuis"), langs });
      if (val("--max")) manquants = manquants.slice(0, Number(val("--max")));
      slugs.push(...manquants);
    }
    slugs = [...new Set(slugs)].filter((s) => fs.existsSync(path.join(POSTS_DIR, `${s}.md`)));
    if (!val("--slugs") && !val("--fichier") && !args.includes("--manquants")) {
      console.log("Usage : --slugs a,b | --fichier liste.txt | --manquants [--depuis AAAA-MM-JJ] [--max N]  [--langs en,de] [--force]");
      process.exit(1);
    }
    console.log(`Traduction de ${slugs.length} article(s) en ${langs.join(", ")} (modèle ${MODELE_PAR_DEFAUT})`);
    const bilan = await traduireArticles(slugs, { langs, force: args.includes("--force") });
    const echecs = bilan.filter((b) => !b.ok);
    console.log(`Terminé : ${bilan.length - echecs.length} traduction(s), ${echecs.length} échec(s).`);
    process.exit(echecs.length ? 2 : 0);
  })().catch((e) => {
    console.error(e);
    process.exit(1);
  });
}
