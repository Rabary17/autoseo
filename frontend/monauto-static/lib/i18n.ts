// Versions étrangères du site (EN / IT / DE / ES) — mise en place du 2026-12-12.
//
// Principe : le français reste la langue source, à la racine (/<slug>/).
// Chaque langue étrangère vit dans son sous-dossier (/en/, /it/, /de/, /es/)
// avec des slugs traduits, et chaque page déclare ses équivalents (hreflang).
// Les traductions d'articles sont des fichiers Markdown dans
// content/i18n/<langue>/<slug-traduit>.md (voir lib/translations.ts et
// scripts/i18n/traduire.js) ; ce fichier-ci ne contient que l'interface :
// libellés, thèmes traduits, formats de date.
import { getCategory } from "./categories";

export const LANGS = ["en", "it", "de", "es"] as const;
export type Lang = (typeof LANGS)[number];
export type AnyLang = "fr" | Lang;
export const ALL_LANGS: AnyLang[] = ["fr", ...LANGS];

export function isLang(value: string): value is Lang {
  return (LANGS as readonly string[]).includes(value);
}

export const LANG_META: Record<AnyLang, { name: string; hreflang: string; ogLocale: string; intl: string }> = {
  fr: { name: "Français", hreflang: "fr", ogLocale: "fr_FR", intl: "fr-FR" },
  en: { name: "English", hreflang: "en", ogLocale: "en_US", intl: "en-US" },
  it: { name: "Italiano", hreflang: "it", ogLocale: "it_IT", intl: "it-IT" },
  de: { name: "Deutsch", hreflang: "de", ogLocale: "de_DE", intl: "de-DE" },
  es: { name: "Español", hreflang: "es", ogLocale: "es_ES", intl: "es-ES" },
};

export function homeUrl(lang: AnyLang): string {
  return lang === "fr" ? "/" : `/${lang}/`;
}

export function formatDateLang(iso: string, lang: AnyLang): string {
  const d = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat(LANG_META[lang].intl, {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(d);
}

export interface UiStrings {
  siteDescription: string;
  home: string;
  heroTitle: string;
  heroLead: string;
  latest: string;
  latestIntro: string;
  themes: string;
  by: string;
  updatedOn: string;
  readAlso: string;
  readIn: string;
  theMedia: string;
  about: string;
  frenchOnly: string;
  rights: string;
  emptyCategory: string;
  translationNote: string;
  mainNav: string;
  aboutAuthor: string;
  englishArchive: string;
}

export const UI: Record<Lang, UiStrings> = {
  en: {
    siteDescription:
      "The expert media on cars and mobility: maintenance, breakdowns, brands, road tests, paperwork. Verified, sourced guides kept up to date by an identified editorial team.",
    home: "Home",
    heroTitle: "Cars and mobility, clearly explained",
    heroLead: "Maintenance, costs, vans, motorhomes, electric and hybrid cars: verified, sourced guides, dated on every article.",
    latest: "Latest articles",
    latestIntro: "Our most recent guides, translated from the French edition of techcars.",
    themes: "Sections",
    by: "By",
    updatedOn: "updated on",
    readAlso: "Read also",
    readIn: "Also available in",
    theMedia: "The media",
    about: "About us",
    frenchOnly: "(in French)",
    rights: "All rights reserved.",
    emptyCategory: "Articles in this section are being translated. Come back soon!",
    translationNote:
      "This article is a translation of the French original, reviewed by the techcars editorial team. Rules, prices and procedures mentioned apply in France unless stated otherwise.",
    mainNav: "Main navigation",
    aboutAuthor: "About the author",
    englishArchive: "More guides in English",
  },
  it: {
    siteDescription:
      "Il media esperto di auto e mobilità: manutenzione, guasti, marchi, prove, pratiche. Guide verificate, con fonti, aggiornate da una redazione identificata.",
    home: "Home",
    heroTitle: "Auto e mobilità, spiegate con chiarezza",
    heroLead: "Manutenzione, costi, furgoni, camper, auto elettriche e ibride: guide verificate e con fonti, datate su ogni articolo.",
    latest: "Ultimi articoli",
    latestIntro: "Le nostre guide più recenti, tradotte dall'edizione francese di techcars.",
    themes: "Sezioni",
    by: "Di",
    updatedOn: "aggiornato il",
    readAlso: "Leggi anche",
    readIn: "Disponibile anche in",
    theMedia: "Il media",
    about: "Chi siamo",
    frenchOnly: "(in francese)",
    rights: "Tutti i diritti riservati.",
    emptyCategory: "Gli articoli di questa sezione sono in corso di traduzione. Torni presto!",
    translationNote:
      "Questo articolo è una traduzione dell'originale francese, rivista dalla redazione di techcars. Norme, prezzi e procedure citati si riferiscono alla Francia, salvo indicazione contraria.",
    mainNav: "Navigazione principale",
    aboutAuthor: "L'autore",
    englishArchive: "",
  },
  de: {
    siteDescription:
      "Das Fachmedium für Auto und Mobilität: Wartung, Pannen, Marken, Tests, Formalitäten. Geprüfte Ratgeber mit Quellen, aktuell gehalten von einer namentlich bekannten Redaktion.",
    home: "Startseite",
    heroTitle: "Auto und Mobilität, verständlich erklärt",
    heroLead: "Wartung, Kosten, Transporter, Wohnmobile, Elektro- und Hybridautos: geprüfte Ratgeber mit Quellen, auf jedem Artikel datiert.",
    latest: "Neueste Artikel",
    latestIntro: "Unsere neuesten Ratgeber, übersetzt aus der französischen Ausgabe von techcars.",
    themes: "Rubriken",
    by: "Von",
    updatedOn: "aktualisiert am",
    readAlso: "Lesen Sie auch",
    readIn: "Auch verfügbar auf",
    theMedia: "Das Medium",
    about: "Über uns",
    frenchOnly: "(auf Französisch)",
    rights: "Alle Rechte vorbehalten.",
    emptyCategory: "Die Artikel dieser Rubrik werden gerade übersetzt. Schauen Sie bald wieder vorbei!",
    translationNote:
      "Dieser Artikel ist eine Übersetzung des französischen Originals, geprüft von der Redaktion von techcars. Genannte Vorschriften, Preise und Verfahren gelten, sofern nicht anders angegeben, in Frankreich.",
    mainNav: "Hauptnavigation",
    aboutAuthor: "Über den Autor",
    englishArchive: "",
  },
  es: {
    siteDescription:
      "El medio experto en automóvil y movilidad: mantenimiento, averías, marcas, pruebas, trámites. Guías verificadas, con fuentes y actualizadas por una redacción identificada.",
    home: "Inicio",
    heroTitle: "El automóvil y la movilidad, explicados con claridad",
    heroLead: "Mantenimiento, costes, furgonetas, autocaravanas, coches eléctricos e híbridos: guías verificadas y con fuentes, fechadas en cada artículo.",
    latest: "Últimos artículos",
    latestIntro: "Nuestras guías más recientes, traducidas de la edición francesa de techcars.",
    themes: "Secciones",
    by: "Por",
    updatedOn: "actualizado el",
    readAlso: "Lea también",
    readIn: "También disponible en",
    theMedia: "El medio",
    about: "Quiénes somos",
    frenchOnly: "(en francés)",
    rights: "Todos los derechos reservados.",
    emptyCategory: "Los artículos de esta sección se están traduciendo. ¡Vuelva pronto!",
    translationNote:
      "Este artículo es una traducción del original francés, revisada por la redacción de techcars. Las normas, precios y trámites citados se aplican en Francia, salvo que se indique lo contrario.",
    mainNav: "Navegación principal",
    aboutAuthor: "Sobre el autor",
    englishArchive: "",
  },
};

// Rubriques traduites : les 11 grandes rubriques (champ `section` de
// lib/categories.ts), pas les 25 catégories fines — une page par rubrique et
// par langue. Clé = libellé français de la rubrique.
type SectionText = { slug: string; title: string };

const SECTION_I18N: Record<string, Record<Lang, SectionText>> = {
  "Camping-car & van": {
    en: { slug: "motorhomes-vans", title: "Motorhomes & vans" },
    it: { slug: "camper-van", title: "Camper e van" },
    de: { slug: "wohnmobile-camper", title: "Wohnmobile & Camper" },
    es: { slug: "autocaravanas-campers", title: "Autocaravanas y campers" },
  },
  "Actualités": {
    en: { slug: "news", title: "News" },
    it: { slug: "notizie", title: "Notizie" },
    de: { slug: "aktuelles", title: "Aktuelles" },
    es: { slug: "actualidad", title: "Actualidad" },
  },
  "Vélo & nouvelles mobilités": {
    en: { slug: "bikes-new-mobility", title: "Bikes & new mobility" },
    it: { slug: "bici-nuova-mobilita", title: "Bici e nuova mobilità" },
    de: { slug: "fahrrad-neue-mobilitaet", title: "Fahrrad & neue Mobilität" },
    es: { slug: "bicicleta-nueva-movilidad", title: "Bicicleta y nueva movilidad" },
  },
  "Utilitaires & flottes pro": {
    en: { slug: "vans-business-fleets", title: "Vans & business fleets" },
    it: { slug: "veicoli-commerciali-flotte", title: "Veicoli commerciali e flotte" },
    de: { slug: "transporter-firmenflotten", title: "Transporter & Firmenflotten" },
    es: { slug: "furgonetas-flotas", title: "Furgonetas y flotas de empresa" },
  },
  "Mobilité partagée & transports": {
    en: { slug: "shared-mobility-transport", title: "Shared mobility & transport" },
    it: { slug: "mobilita-condivisa-trasporti", title: "Mobilità condivisa e trasporti" },
    de: { slug: "geteilte-mobilitaet-verkehr", title: "Geteilte Mobilität & Verkehr" },
    es: { slug: "movilidad-compartida-transporte", title: "Movilidad compartida y transporte" },
  },
  "Entretien & révision": {
    en: { slug: "maintenance-servicing", title: "Maintenance & servicing" },
    it: { slug: "manutenzione-tagliandi", title: "Manutenzione e tagliandi" },
    de: { slug: "wartung-inspektion", title: "Wartung & Inspektion" },
    es: { slug: "mantenimiento-revision", title: "Mantenimiento y revisión" },
  },
  "Carte grise & démarches": {
    en: { slug: "registration-paperwork", title: "Registration & paperwork" },
    it: { slug: "immatricolazione-pratiche", title: "Immatricolazione e pratiche" },
    de: { slug: "zulassung-formalitaeten", title: "Zulassung & Formalitäten" },
    es: { slug: "matriculacion-tramites", title: "Matriculación y trámites" },
  },
  "Combien ça coûte vraiment": {
    en: { slug: "true-cost", title: "What it really costs" },
    it: { slug: "quanto-costa-davvero", title: "Quanto costa davvero" },
    de: { slug: "was-es-wirklich-kostet", title: "Was es wirklich kostet" },
    es: { slug: "cuanto-cuesta-realmente", title: "Cuánto cuesta realmente" },
  },
  "Carburants & consommation": {
    en: { slug: "fuels-consumption", title: "Fuels & consumption" },
    it: { slug: "carburanti-consumi", title: "Carburanti e consumi" },
    de: { slug: "kraftstoffe-verbrauch", title: "Kraftstoffe & Verbrauch" },
    es: { slug: "combustibles-consumo", title: "Combustibles y consumo" },
  },
  "Sport auto & passion": {
    en: { slug: "motorsport", title: "Motorsport & passion" },
    it: { slug: "motorsport", title: "Motorsport e passione" },
    de: { slug: "motorsport", title: "Motorsport & Leidenschaft" },
    es: { slug: "deporte-motor", title: "Deporte de motor y pasión" },
  },
  "Électrique & hybride": {
    en: { slug: "electric-hybrid", title: "Electric & hybrid" },
    it: { slug: "elettrico-ibrido", title: "Elettrico e ibrido" },
    de: { slug: "elektro-hybrid", title: "Elektro & Hybrid" },
    es: { slug: "electrico-hibrido", title: "Eléctrico e híbrido" },
  },
};

export interface LocalizedCategory extends SectionText {
  /** Libellé français de la rubrique. */
  section: string;
  url: string;
}

export function localizedCategories(lang: Lang): LocalizedCategory[] {
  return Object.entries(SECTION_I18N).map(([section, t]) => ({
    ...t[lang],
    section,
    url: `/${lang}/${t[lang].slug}/`,
  }));
}

/** Rubrique traduite d'un article, à partir de sa catégorie (lib/categories.ts). */
export function localizedCategory(lang: Lang, frCategory: string | undefined): LocalizedCategory | undefined {
  const section = getCategory(frCategory)?.section;
  return localizedCategories(lang).find((c) => c.section === section);
}

export function localizedCategoryBySlug(lang: Lang, slug: string): LocalizedCategory | undefined {
  return localizedCategories(lang).find((c) => c.slug === slug);
}
