/**
 * The privacy page (content/pages/privacy/en.mdx, src/lib/privacy.ts): it exists in every locale, in
 * English with the translation notice elsewhere, like the About page; it gives its date and the contact
 * address; and every page's footer links it, on Lumenary Math's pages and everywhere else.
 */
import { describe, expect, it, vi } from "vitest";
import type { ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { LOCALES, LOCALE_META } from "@/i18n/config";
import { getMessages, makeT } from "@/i18n/dictionary";
import { PRIVACY_CONTACT, PRIVACY_EFFECTIVE } from "@/lib/privacy";
import { MATH_PROJECT_PAGES, PROJECT_PAGES } from "@/lib/site-nav";
import PrivacyPage from "@/app/[locale]/privacy/page";
import { SiteFooter } from "@/components/site/SiteFooter";
import sitemap from "@/app/sitemap";
import { exists, read } from "./helpers";

const pathname = vi.hoisted(() => ({ current: "/en/" }));
vi.mock("next/navigation", () => ({ usePathname: () => pathname.current }));

const decode = (html: string) => html.replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&");

/** The page, rendered: it returns the (async) ProsePage, which renderToStaticMarkup can't await itself. */
async function render(locale: string): Promise<string> {
  const page = (await PrivacyPage({ params: Promise.resolve({ locale }) })) as ReactElement<Record<string, unknown>>;
  const body = await (page.type as (props: Record<string, unknown>) => Promise<ReactElement>)(page.props);
  return decode(renderToStaticMarkup(body));
}

describe("the privacy page", () => {
  it("is written once, in English", () => {
    expect(exists("content/pages/privacy/en.mdx")).toBe(true);
    expect(read("content/pages/privacy/en.mdx")).toContain("<PrivacyContact />");
  });

  it.each(LOCALES)("renders in %s, with its date and the contact address", async (locale) => {
    const html = await render(locale);
    expect(html).toContain(`In effect from ${PRIVACY_EFFECTIVE}.`);
    expect(html).toContain(`href="mailto:${PRIVACY_CONTACT}"`);
    expect(html).toContain("no third-party ads");
    if (locale === "en") return;
    const t = makeT(await getMessages(locale));
    expect(html).toContain(t("language.fallbackNotice", { language: LOCALE_META[locale].nativeName, fallback: LOCALE_META.en.nativeName }));
    expect(html).toContain('lang="en"');
  });

  it("gives an address Lumenary Academy already uses, and a date", () => {
    expect(PRIVACY_CONTACT).toBe("ian@lumenary.academy");
    expect(PRIVACY_EFFECTIVE).toMatch(/^\d{1,2} [A-Z][a-z]+ \d{4}$/);
  });

  it("is in the sitemap in every locale", () => {
    const urls = sitemap().map((e) => e.url);
    for (const locale of LOCALES) expect(urls).toContain(`https://scientia.lumenary.academy/${locale}/privacy/`);
  });
});

describe("the footer", () => {
  it("lists the privacy page in both project columns", () => {
    for (const list of [PROJECT_PAGES, MATH_PROJECT_PAGES]) expect(list.filter((i) => i.key === "privacy" && i.path === "privacy")).toHaveLength(1);
  });

  it.each(["/en/", "/es/cs/functions/", "/ar/math/", "/sw/privacy/"])("links it on %s, in the page's language", async (page) => {
    pathname.current = page;
    const locale = page.split("/")[1] as (typeof LOCALES)[number];
    const t = makeT(await getMessages(locale));
    const html = decode(renderToStaticMarkup(SiteFooter({ locale, t })));
    // next/link drops the trailing slash outside the build, which exports with trailingSlash: true.
    expect(html.match(new RegExp(`href="/${locale}/privacy/?"[^>]*>${t("nav.privacy")}<`, "g"))).toHaveLength(1);
  });
});
