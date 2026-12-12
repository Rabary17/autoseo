import JsonLd from "@/components/JsonLd";
import { breadcrumbSchema } from "@/lib/schema";
import { SITE_URL } from "@/lib/site";

// Fil d'Ariane visible + son équivalent JSON-LD (BreadcrumbList), toujours
// synchronisés. `href` relatif ("/blog/"). Gabarit techno-play.
export default function Breadcrumbs({ items, label = "Fil d'Ariane" }: { items: { name: string; href: string }[]; label?: string }) {
  return (
    <>
      <JsonLd data={breadcrumbSchema(items.map((i) => ({ name: i.name, url: `${SITE_URL}${i.href}` })))} />
      <nav className="breadcrumbs" aria-label={label}>
        <ol>
          {items.map((item, i) => (
            <li key={item.href}>
              {i < items.length - 1 ? <a href={item.href}>{item.name}</a> : <span aria-current="page">{item.name}</span>}
            </li>
          ))}
        </ol>
      </nav>
    </>
  );
}
