// Polices du site (next/font, auto-hébergées au build) — partagées par la
// mise en page française (app/(fr)/layout.tsx) et celle des langues
// étrangères (components/i18n/LocaleShell.tsx). Bricolage Grotesque 600/700
// pour les titres, Inter 400/500/600 pour le texte courant.
import { Bricolage_Grotesque, Inter } from "next/font/google";

export const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-display",
  display: "swap",
});
export const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-body",
  display: "swap",
});
