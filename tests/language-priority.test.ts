/**
 * The order in which translations expand: content/registry/language-priority.json, which
 * scripts/language-priority.mjs computes from Unicode CLDR (`node scripts/language-priority.mjs`).
 */
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
// @ts-expect-error -- plain ESM script without type declarations
import { PRIORITY_FILE, languagePriority, languageScript, render } from "../scripts/language-priority.mjs";
// @ts-expect-error -- plain ESM script without type declarations
import { translationJobs } from "../scripts/translation-jobs.mjs";

const ROOT = path.resolve(import.meta.dirname, "..");
const registry = JSON.parse(fs.readFileSync(path.join(ROOT, "content/registry/languages.json"), "utf8"));
const committed = fs.readFileSync(PRIORITY_FILE, "utf8");
const priority = JSON.parse(committed);

describe("the language priority (content/registry/language-priority.json; run node scripts/language-priority.mjs)", () => {
  it("is what the script computes from the pinned CLDR and the registry", () => {
    expect(committed).toBe(render(languagePriority()));
  });

  it("ranks every registry language exactly once, 1 to N", () => {
    const tags = priority.languages.map((l: { tag: string }) => l.tag);
    expect([...tags].sort()).toEqual(registry.languages.map((l: { tag: string }) => l.tag).sort());
    expect(priority.languages.map((l: { rank: number }) => l.rank)).toEqual(tags.map((_: string, i: number) => i + 1));
  });

  it("orders by continents, then countries, then speakers", () => {
    const rows: { continents: number; countries: number; speakers: number | null }[] = priority.languages;
    const key = (r: (typeof rows)[number]) => [r.continents, r.countries, r.speakers ?? -1];
    for (let i = 1; i < rows.length; i++) {
      const [a, b] = [key(rows[i - 1]), key(rows[i])];
      const first = a.findIndex((v, j) => v !== b[j]);
      if (first >= 0) expect(a[first]).toBeGreaterThan(b[first]);
    }
    expect(priority.languages[0].tag).toBe("en");
  });

  it("counts continents from the countries where a language is official", () => {
    const row = (tag: string) => priority.languages.find((l: { tag: string }) => l.tag === tag);
    expect(row("en").continentNames).toEqual(["Africa", "Asia", "Europe", "Oceania", "North America", "South America"]);
    expect(row("pt").continentNames).toEqual(["Africa", "Asia", "Europe", "South America"]);
    for (const l of priority.languages) {
      expect(l.continents).toBe(l.continentNames.length);
      if (l.countries === 0) expect(l.continents).toBe(0);
    }
  });

  it("matches tags to CLDR by language and script", () => {
    const likely = { zh: "zh-Hans-CN", pa: "pa-Guru-IN", sr: "sr-Cyrl-RS" };
    expect(languageScript("zh-Hans", likely)).toBe("zh-Hans");
    expect(languageScript("zh", likely)).toBe("zh-Hans");
    expect(languageScript("zh_Hant", likely)).toBe("zh-Hant");
    expect(languageScript("pa", likely)).toBe("pa-Guru");
    expect(languageScript("pa_Arab", likely)).toBe("pa-Arab");
    const row = (tag: string) => priority.languages.find((l: { tag: string }) => l.tag === tag);
    expect(row("zh-Hans").cldr).toEqual(["zh"]);
    expect(row("zh-Hant").cldr).toEqual(["zh_Hant"]);
    expect(row("pa-Arab").cldr).toEqual(["pa_Arab"]);
  });

  it("orders translation jobs by language within each priority", () => {
    const { jobs }: { jobs: { priority: number; languageRank: number }[] } = translationJobs();
    for (let i = 1; i < jobs.length; i++) {
      const a = jobs[i - 1], b = jobs[i];
      if (a.priority === b.priority) expect(a.languageRank).toBeLessThanOrEqual(b.languageRank);
    }
  });
});
