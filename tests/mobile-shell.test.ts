/**
 * The apps' start and offline screens (mobile/www) show the site's own subjects, locales and words:
 * mobile/www/data.js, which scripts/mobile-strings.mjs writes (`npm run mobile:data`), must match
 * the site's sources.
 */
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { LOCALES, LOCALE_META } from "@/i18n/config";
import { SITE_URL } from "@/lib/sites";
import { scientiaSubjects } from "@/lib/subjects";

const ROOT = path.resolve(import.meta.dirname, "..");
const read = (p: string) => fs.readFileSync(path.join(ROOT, p), "utf8");

interface Data {
  site: string;
  locales: { tag: string; name: string; dir: string }[];
  subjects: { key: string; path: string }[];
  strings: Record<string, Record<string, string>>;
}
const data: Data = (() => {
  const win: { SCIENTIA?: Data } = {};
  new Function("window", read("mobile/www/data.js"))(win);
  return win.SCIENTIA!;
})();
const lookup = (messages: unknown, key: string): unknown => key.split(".").reduce<unknown>((v, k) => (v && typeof v === "object" ? (v as Record<string, unknown>)[k] : undefined), messages);
const siteString = (locale: string, key: string) => lookup(JSON.parse(read(`src/i18n/messages/${locale}.json`)), key) ?? lookup(JSON.parse(read("src/i18n/messages/en.json")), key);
const own: Record<string, Record<string, string>> = JSON.parse(read("mobile/strings.json"));

describe("the apps' start and offline screens (mobile/www/data.js; run npm run mobile:data)", () => {
  it("open this site", () => {
    expect(data.site).toBe(SITE_URL);
  });

  it("offer the site's locales, by their own names, in their own writing direction", () => {
    expect(data.locales).toEqual(LOCALES.map((tag) => ({ tag, name: LOCALE_META[tag].nativeName, dir: LOCALE_META[tag].dir })));
  });

  it("list the subjects the site has pages for, in its order", () => {
    expect(data.subjects).toEqual(scientiaSubjects().open.map(({ key, path }) => ({ key, path })));
  });

  it("use the site's own words in every locale", () => {
    for (const locale of LOCALES) {
      for (const key of ["meta.siteName", "meta.tagline", "nav.languages", "divisions.subjectsTitle", "exercise.tryAgain"]) expect(data.strings[locale][key], `${locale} ${key}`).toBe(siteString(locale, key));
      for (const s of data.subjects)
        for (const key of [`divisions.${s.key}`, `divisions.${s.key}Text`]) expect(data.strings[locale][key], `${locale} ${key}`).toBe(siteString(locale, key));
    }
  });

  it("have the apps' own strings (mobile/strings.json) in every locale", () => {
    const keys = Object.keys(own.en).sort();
    expect(Object.keys(own).sort()).toEqual([...LOCALES].sort());
    for (const locale of LOCALES) {
      expect(Object.keys(own[locale]).sort(), locale).toEqual(keys);
      for (const key of keys) {
        expect(own[locale][key].trim(), `${locale} ${key}`).not.toBe("");
        expect(data.strings[locale][key], `${locale} ${key}`).toBe(own[locale][key]);
      }
    }
  });
});
