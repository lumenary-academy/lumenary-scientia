import type { Metadata } from "next";
import { getT, resolveLocale } from "@/i18n/server";
import { getPage } from "@/lib/content";
import { PRIVACY_CONTACT, PRIVACY_EFFECTIVE } from "@/lib/privacy";
import { ProsePage } from "@/components/site/ProsePage";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const page = getPage("privacy", await resolveLocale(params));
  return { title: page.frontmatter.title, description: page.frontmatter.lead };
}

/** The date and the address the page's text uses, from src/lib/privacy.ts. */
const components = {
  PrivacyEffective: () => (
    <p>
      <strong>In effect from {PRIVACY_EFFECTIVE}.</strong>
    </p>
  ),
  PrivacyContact: () => <a href={`mailto:${PRIVACY_CONTACT}`}>{PRIVACY_CONTACT}</a>,
};

/** What Lumenary Scientia keeps, and what it never does: in English in every locale, with the translation notice, like the About page. */
export default async function PrivacyPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = await resolveLocale(params);
  const t = await getT(locale);
  return <ProsePage slug="privacy" locale={locale} t={t} eyebrow={t("meta.siteName")} components={components} />;
}
