import LocaleSlug, { localeSlugParams, localeSlugMetadata } from "@/components/i18n/LocaleSlug";

export const dynamicParams = false;

export function generateStaticParams() {
  return localeSlugParams("en");
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return localeSlugMetadata("en", slug);
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <LocaleSlug lang="en" slug={slug} />;
}
