#!/usr/bin/env node
/**
 * language-priority.mjs — the order in which Lumenary Scientia's translations expand, from one cited,
 * dated dataset: Unicode CLDR's supplemental territory data (the `cldr-core` package, pinned in
 * package.json). Writes content/registry/language-priority.json (docs/i18n/language-registry.md §2).
 *
 * For every language in content/registry/languages.json:
 *   continents of those countries, among the six inhabited ones as CLDR groups territories (UN M49):
 *              Africa 002, Asia 142, Europe 150, Oceania 009, North America 003 (with Central
 *              America and the Caribbean), South America 005.
 *   countries  the UN member states (CLDR's "UN" grouping, 193) where CLDR gives the language
 *              official or de facto official status nationally (regional and minority status do
 *              not count).
 *   speakers   Σ over CLDR territories of population × the language's populationPercent: CLDR's
 *              estimate of the people in each territory who use the language, first or second
 *              language alike. Rounded to the nearest thousand.
 * Ranked by speakers, most first, then continents, then countries, then tag. Ian changed the rule
 * on 2026-12-01 to "What we build should follow population" (it had been, from 2026-11-30,
 * "continents first, countries second and population third"). A registry tag matches the CLDR
 * languages with the same language and script once both are expanded with CLDR's likely subtags
 * (`zh-Hans` is CLDR's `zh`; `pa-Arab` is `pa_Arab`, not `pa`). A tag CLDR replaces by a language in one country (its
 * languageAlias: `prs` is `fa-AF`, `cnr` is `sr-ME`) counts that language in that country only.
 * Languages CLDR has no figures for come last, by tag.
 *
 *   node scripts/language-priority.mjs           # write the file
 *   node scripts/language-priority.mjs --check   # exit 1 if the file is out of date
 */
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const PRIORITY_FILE = path.join(ROOT, "content/registry/language-priority.json");
const require = createRequire(import.meta.url);

/** The six inhabited continents, as CLDR's territory containment (UN M49) groups them. */
export const CONTINENTS = [
  ["002", "Africa"],
  ["142", "Asia"],
  ["150", "Europe"],
  ["009", "Oceania"],
  ["003", "North America"],
  ["005", "South America"],
];

/** Official status that counts a country: national, not regional or minority. */
const NATIONAL = new Set(["official", "de_facto_official"]);

function cldr() {
  const dir = path.dirname(require.resolve("cldr-core/package.json"));
  const load = (f) => JSON.parse(fs.readFileSync(path.join(dir, "supplemental", f), "utf8")).supplemental;
  const info = load("territoryInfo.json");
  return {
    version: info.version._cldrVersion,
    pkg: JSON.parse(fs.readFileSync(path.join(dir, "package.json"), "utf8")).version,
    territories: info.territoryInfo,
    containment: load("territoryContainment.json").territoryContainment,
    un: new Set(load("territoryContainment.json").territoryContainment.UN._contains),
    likely: load("likelySubtags.json").likelySubtags,
    aliases: load("aliases.json").metadata.alias.languageAlias,
  };
}

/** "lang-Script" for a BCP 47 tag or a CLDR code (`zh_Hant`), via CLDR's likely subtags. */
export function languageScript(code, likely) {
  const parts = code.replace(/_/g, "-").split("-");
  const lang = parts[0].toLowerCase();
  const script = parts.slice(1).find((p) => /^[A-Za-z]{4}$/.test(p));
  if (script) return `${lang}-${script[0].toUpperCase()}${script.slice(1).toLowerCase()}`;
  const max = likely[lang];
  const s = max?.split("-").find((p, i) => i > 0 && /^[A-Za-z]{4}$/.test(p));
  return s ? `${lang}-${s}` : lang;
}

/** Each territory's continent (a CONTINENTS code), through CLDR's containment tree. */
function continentOf(containment) {
  const out = new Map();
  const walk = (group, continent) => {
    for (const t of containment[group]?._contains ?? []) {
      if (/^[A-Z]{2}$/.test(t)) out.set(t, continent);
      else walk(t, continent);
    }
  };
  for (const [c] of CONTINENTS) walk(c, c);
  return out;
}

/** Speakers and official UN member states for every CLDR language code. */
function cldrFigures(data) {
  const out = new Map();
  for (const [territory, info] of Object.entries(data.territories)) {
    const population = Number(info._population ?? 0);
    for (const [code, lp] of Object.entries(info.languagePopulation ?? {})) {
      const f = out.get(code) ?? { speakers: 0, countries: new Set() };
      f.speakers += (population * Number(lp._populationPercent ?? 0)) / 100;
      if (data.un.has(territory) && NATIONAL.has(lp._officialStatus)) f.countries.add(territory);
      out.set(code, f);
    }
  }
  return out;
}

/**
 * A tag CLDR replaces by a language in one country (`prs` → `fa-AF`): that language's share of that
 * country, the largest of its scripts there (`sr` 5% and `sr_Latn` 100% in ME are the same people).
 */
function regionalAlias(tag, data) {
  const m = /^([a-z]{2,3})-([A-Z]{2})$/.exec(data.aliases[tag]?._replacement ?? "");
  const info = m && data.territories[m[2]];
  if (!info) return null;
  const codes = Object.entries(info.languagePopulation ?? {}).filter(([c]) => c.split("_")[0] === m[1]);
  if (!codes.length) return null;
  const percent = Math.max(...codes.map(([, lp]) => Number(lp._populationPercent ?? 0)));
  const official = data.un.has(m[2]) && codes.some(([, lp]) => NATIONAL.has(lp._officialStatus));
  return {
    speakers: (Number(info._population ?? 0) * percent) / 100,
    countries: official ? [m[2]] : [],
    cldr: codes.map(([c]) => `${c}@${m[2]}`).sort(),
  };
}

export function languagePriority(registry = JSON.parse(fs.readFileSync(path.join(ROOT, "content/registry/languages.json"), "utf8")), data = cldr()) {
  const figures = cldrFigures(data);
  const continent = continentOf(data.containment);
  const byKey = new Map();
  for (const [code, f] of figures) {
    const key = languageScript(code, data.likely);
    byKey.set(key, [...(byKey.get(key) ?? []), [code, f]]);
  }
  const rows = registry.languages.map((l) => {
    const matched = byKey.get(languageScript(l.tag, data.likely)) ?? [];
    const alias = matched.length ? null : regionalAlias(l.tag, data);
    const speakers = alias ? alias.speakers : matched.reduce((n, [, f]) => n + f.speakers, 0);
    const countries = alias ? alias.countries : [...new Set(matched.flatMap(([, f]) => [...f.countries]))].sort();
    return {
      tag: l.tag,
      name: l.name,
      ...(l.variantOf ? { variantOf: l.variantOf } : {}),
      continents: new Set(countries.map((c) => continent.get(c))).size,
      continentNames: CONTINENTS.filter(([code]) => countries.some((c) => continent.get(c) === code)).map(([, name]) => name),
      countries: countries.length,
      countryCodes: countries,
      speakers: matched.length || alias ? Math.round(speakers / 1000) * 1000 : null,
      cldr: alias ? alias.cldr : matched.map(([c]) => c).sort(),
      translationStatus: l.translationStatus,
    };
  });
  rows.sort((a, b) => (b.speakers ?? -1) - (a.speakers ?? -1) || b.continents - a.continents || b.countries - a.countries || a.tag.localeCompare(b.tag));
  const covered = new Set(rows.flatMap((r) => r.cldr.filter((c) => !c.includes("@"))));
  const notInRegistry = [...figures]
    .filter(([code, f]) => !covered.has(code) && f.speakers >= 10e6)
    .map(([code, f]) => ({ cldr: code, speakers: Math.round(f.speakers / 1000) * 1000, countries: f.countries.size }))
    .sort((a, b) => b.speakers - a.speakers || a.cldr.localeCompare(b.cldr));
  return {
    version: 1,
    source: {
      dataset: "Unicode CLDR, supplemental territoryInfo, territoryContainment (UN and the continents), likelySubtags and languageAlias",
      cldrVersion: data.version,
      package: `cldr-core@${data.pkg}`,
      url: `https://cldr.unicode.org/downloads/cldr-${data.version}`,
    },
    method:
      "countries: UN member states where CLDR gives the language official or de facto official status; continents: of those countries, among Africa, Asia, Europe, Oceania, North America and South America (CLDR's UN M49 containment); speakers: Σ over CLDR territories of population × the language's populationPercent (first and second language), rounded to the nearest thousand; a tag CLDR aliases to a language in one country (prs = fa-AF, cnr = sr-ME) counts only there; order: speakers (most first), then continents, then countries, then tag. Written by scripts/language-priority.mjs.",
    languages: rows.map((r, i) => ({ rank: i + 1, ...r })),
    notInRegistry,
  };
}

export const render = (p) => `${JSON.stringify(p, null, 2)}\n`;

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const text = render(languagePriority());
  if (process.argv.includes("--check")) {
    const ok = fs.existsSync(PRIORITY_FILE) && fs.readFileSync(PRIORITY_FILE, "utf8") === text;
    if (!ok) console.error("content/registry/language-priority.json is out of date: run node scripts/language-priority.mjs");
    process.exit(ok ? 0 : 1);
  }
  fs.writeFileSync(PRIORITY_FILE, text);
  const p = JSON.parse(text);
  console.log(`language priority (CLDR ${p.source.cldrVersion}): ${p.languages.length} languages`);
  for (const l of p.languages.slice(0, 20)) console.log(`  ${String(l.rank).padStart(3)} ${l.tag.padEnd(8)} ${l.continents} continents  ${String(l.countries).padStart(2)} countries  ${((l.speakers ?? 0) / 1e6).toFixed(1).padStart(7)}M`);
}
