import LocaleHome, { localeHomeMetadata } from "@/components/i18n/LocaleHome";

export const metadata = localeHomeMetadata("de");

export default function Page() {
  return <LocaleHome lang="de" />;
}
