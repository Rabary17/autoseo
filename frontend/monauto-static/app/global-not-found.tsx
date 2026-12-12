// 404 globale (Next.js 15.4+, experimental.globalNotFound) : le site a
// plusieurs mises en page racines (français + versions étrangères, voir
// lib/i18n.ts), la page 404 réutilise donc celle du français.
import type { Metadata } from "next";
import FrLayout from "./(fr)/layout";

export const metadata: Metadata = {
  title: "Page introuvable",
  robots: { index: false, follow: true },
};

export default function GlobalNotFound() {
  return (
    <FrLayout>
      <h1>Page introuvable</h1>
      <p>Cette page n&apos;existe pas ou plus.</p>
      <p>
        <a href="/">Retour à l&apos;accueil</a>
      </p>
    </FrLayout>
  );
}
