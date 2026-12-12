import { SITE_NAME } from "@/lib/site";

// Logo techcars : « cars » est noir sur logo.png, illisible sur le fond sombre
// du mode sombre (prefers-color-scheme, voir app/globals.css) — le navigateur
// prend alors logo-dark.png (« cars » en blanc).
export default function Logo() {
  return (
    <picture>
      <source srcSet="/logo-dark.png" media="(prefers-color-scheme: dark)" />
      {/* eslint-disable-next-line @next/next/no-img-element -- export statique */}
      <img className="site-logo__brand" src="/logo.png" alt={SITE_NAME} width={343} height={28} />
    </picture>
  );
}
