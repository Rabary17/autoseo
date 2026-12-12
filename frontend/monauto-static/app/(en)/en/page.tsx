import LocaleHome, { localeHomeMetadata } from "@/components/i18n/LocaleHome";

export const metadata = localeHomeMetadata("en");

export default function Page() {
  return <LocaleHome lang="en" />;
}
