import LocaleHome, { localeHomeMetadata } from "@/components/i18n/LocaleHome";

export const metadata = localeHomeMetadata("es");

export default function Page() {
  return <LocaleHome lang="es" />;
}
