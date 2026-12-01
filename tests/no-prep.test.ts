/**
 * Lumenary Prep, Lumenary Academy's paid division, is not advertised here: the owner's rule of 1 December
 * 2026. Scientia is free, so no page in any locale links to Prep or names it: not the front page's line
 * about the academy, not "From the same owner", not the footer's divisions column, and not the about
 * and contribute pages. Every page is built from src/ and content/, which never use Prep's address.
 */
import { describe, expect, it, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import type { ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { LOCALES } from "@/i18n/config";
import { getMessages, makeT } from "@/i18n/dictionary";
import HomePage from "@/app/[locale]/page";
import AboutPage from "@/app/[locale]/about/page";
import ContributePage from "@/app/[locale]/contribute/page";
import { SiteFooter } from "@/components/site/SiteFooter";
import { ROOT } from "./helpers";

const pathname = vi.hoisted(() => ({ current: "/en/" }));
vi.mock("next/navigation", () => ({ usePathname: () => pathname.current }));

const params = (locale: string) => ({ params: Promise.resolve({ locale }) });
const decode = (html: string) => html.replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&");
const PREP = /prep\.lumenary\.academy|Lumenary Prep/;

/** A prose page returns the (async) ProsePage, which renderToStaticMarkup can't await itself. */
async function prose(page: Promise<ReactElement<Record<string, unknown>>> | ReactElement<Record<string, unknown>>): Promise<string> {
  const el = await page;
  return renderToStaticMarkup(await (el.type as (props: Record<string, unknown>) => Promise<ReactElement>)(el.props));
}

describe.each(LOCALES)("Lumenary Prep in %s", (locale) => {
  it("is neither linked nor named on the front, about or contribute page, nor in the footer of any kind of page", async () => {
    const t = makeT(await getMessages(locale));
    const pages: Record<string, string> = {
      home: renderToStaticMarkup(await HomePage(params(locale))),
      about: await prose(AboutPage(params(locale)) as Promise<ReactElement<Record<string, unknown>>>),
      contribute: await prose(ContributePage(params(locale)) as Promise<ReactElement<Record<string, unknown>>>),
    };
    for (const page of [`/${locale}/`, `/${locale}/cs/functions/`, `/${locale}/math/`]) {
      pathname.current = page;
      pages[`footer on ${page}`] = renderToStaticMarkup(SiteFooter({ locale, t }));
    }
    for (const [name, html] of Object.entries(pages)) expect(decode(html), name).not.toMatch(PREP);
    // The footer still links the free division, Lumenary Lingua.
    expect(pages[`footer on /${locale}/`]).toContain("lingua.lumenary.academy");
  });
});

describe("the source", () => {
  const walk = (dir: string): string[] =>
    fs
      .readdirSync(path.join(ROOT, dir), { recursive: true, encoding: "utf8" })
      .map((f) => path.join(dir, f))
      .filter((f) => /\.(tsx?|mjs|js|json|mdx?|txt|xml|html)$/.test(f) && fs.statSync(path.join(ROOT, f)).isFile());
  const read = (f: string) => fs.readFileSync(path.join(ROOT, f), "utf8");

  it("never uses Prep's address, link or strings", () => {
    const files = [...walk("src"), ...walk("public")];
    expect(files.length).toBeGreaterThan(50);
    const prep = /prep\.lumenary\.academy|PREP_URL|nav\.prep|sameOwner\.prep|site: "prep"|\{prep\}/;
    expect(files.filter((f) => prep.test(read(f)))).toEqual([]);
  });

  it("names Prep in no lesson, course, page or catalogue", () => {
    const files = [...walk("content"), ...walk(path.join("src", "i18n", "messages"))];
    expect(files.length).toBeGreaterThan(400);
    expect(files.filter((f) => PREP.test(read(f)) || /"prep"/.test(read(f)))).toEqual([]);
  });
});
