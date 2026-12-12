import LocaleHome, { localeHomeMetadata } from "@/components/i18n/LocaleHome";

export const metadata = localeHomeMetadata("it");

export default function Page() {
  return <LocaleHome lang="it" />;
}
