// Version « it » — gabarit commun : components/i18n/LocaleShell.tsx (voir lib/i18n.ts).
import type { Metadata } from "next";
import LocaleShell, { localeMetadata } from "@/components/i18n/LocaleShell";

export const metadata: Metadata = localeMetadata("it");

export default function Layout({ children }: { children: React.ReactNode }) {
  return <LocaleShell lang="it">{children}</LocaleShell>;
}
