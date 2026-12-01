/**
 * Lumenary Scientia's achievements (src/lib/achievements.ts, docs/achievements.md): ids frozen and
 * unique, every one titled and described, nothing commercial or competitive in what they say, the
 * catalogue served at /achievements.json, and each achievement measured truthfully from what the site
 * records. New strings are English first; until translated, other locales fall back to English and the
 * translation job board (scripts/translation-jobs.mjs) lists them.
 */
import { describe, expect, it } from "vitest";
import { LOCALES } from "@/i18n/config";
import { getMessages, makeT } from "@/i18n/dictionary";
import { ACHIEVEMENTS, CATALOGUE_URL } from "@/lib/achievements";
import { checkAchievements, evaluate, factsOf, reconcile, type AchievementCatalogue } from "@/lib/achievements-engine";
import { emptyProgress, withAttempt, type ProgressStore } from "@/lib/progress";
import { getExercises, lessonSlugs, trailSlugs } from "@/lib/content";
import { getCourseExercises, getCourses } from "@/lib/courses";
import { scientiaSubjects, subjectOf } from "@/lib/subjects";
import { GET } from "@/app/achievements.json/route";
// @ts-expect-error -- plain ESM script without type declarations
import { translationJobs } from "../scripts/translation-jobs.mjs";
import { json } from "./helpers";

/** The shipped ids. Learners' browsers store them: never rename or reuse one; add new ones at the end. */
const SHIPPED = [
  "first-lesson",
  "lessons-10",
  "lessons-50",
  "lessons-100",
  "first-exercise",
  "exercises-10",
  "exercises-50",
  "exercises-100",
  "exercises-500",
  "lesson-complete",
  "level-explored",
  "level-complete",
  "course-explored",
  "math-all-levels",
  "subjects-3",
  "subjects-all",
  "languages-3",
  "first-trail",
  "trails-5",
  "trails-all",
];

const at = "2026-12-01T10:00:00.000Z";
type Tree = { [k: string]: string | Tree };

describe("the achievements", () => {
  it("are the shipped list, with unique kebab-case ids", () => {
    expect(ACHIEVEMENTS.map((a) => a.id)).toEqual(SHIPPED);
    expect(checkAchievements(ACHIEVEMENTS)).toEqual([]);
  });
  it("each have a title, a description and a group heading, in English", async () => {
    const t = makeT(await getMessages("en"));
    for (const a of ACHIEVEMENTS)
      for (const key of [`achievements.titles.${a.id}`, `achievements.descriptions.${a.id}`, `achievements.groups.${a.group}`]) expect(t(key), key).not.toBe(key);
  });
  it("have no strings for achievements that do not exist", () => {
    const en = json<Tree>("src/i18n/messages/en.json").achievements as Tree;
    expect(Object.keys(en.titles as Tree)).toEqual(SHIPPED);
    expect(Object.keys(en.descriptions as Tree)).toEqual(SHIPPED);
  });
});

describe("what achievements say", () => {
  /** Anything that sells, pressures or compares: achievements reward learning only. */
  const DENY = [
    /\btutor/i,
    /\bclass(es)?\b/i,
    /\bprep\b/i,
    /\bgideon\b/i,
    /\btasks?\b/i,
    /\bbuy/i,
    /\bpurchas/i,
    /\bprice/i,
    /\bpay/i,
    /\bpaid\b/i,
    /\bcost/i,
    /\bsubscri/i,
    /\bupgrade/i,
    /\bpremium\b/i,
    /\bpro\b/i,
    /\bshop/i,
    /\bsale\b/i,
    /\bdiscount/i,
    /\bcoupon/i,
    /\boffer/i,
    /\bsponsor/i,
    /\bpartner/i,
    /\badvert/i,
    /\bsign[ -]?up\b/i,
    /\bregister/i,
    /\baccount\b/i,
    /\bshare\b/i,
    /\binvite/i,
    /\brefer/i,
    /\bfriend/i,
    /\bstreak/i,
    /\bleaderboard/i,
    /\brank/i,
    /\bbeat\b/i,
    /\bdaily\b/i,
    /\bevery day\b/i,
    /\$/,
  ];
  const flatten = (tree: Tree): string[] => Object.values(tree).flatMap((v) => (typeof v === "string" ? [v] : flatten(v)));
  it("is never commercial or competitive", () => {
    const strings = flatten(json<Tree>("src/i18n/messages/en.json").achievements as Tree);
    expect(strings.length).toBeGreaterThan(SHIPPED.length * 2);
    for (const s of strings) for (const word of DENY) expect(s, String(word)).not.toMatch(word);
  });
  for (const locale of LOCALES.filter((l) => l !== "en"))
    it(`names no product, price or brand in ${locale} (once translated)`, () => {
      const tree = json<Tree>(`src/i18n/messages/${locale}.json`).achievements as Tree | undefined;
      for (const s of tree ? flatten(tree) : []) expect(s).not.toMatch(/[$€£₹¥]|Gideon|\bPrep\b|Tasks|Peace Cat|Keep\b/);
    });
});

describe("translations", () => {
  const board = translationJobs() as { jobs: { kind: string; locale: string; keys?: string[] }[] };
  it("fall back to English for strings not yet translated", async () => {
    const t = makeT(await getMessages("sw"));
    expect(t("achievements.titles.first-lesson")).not.toBe("achievements.titles.first-lesson");
  });
  for (const locale of LOCALES.filter((l) => l !== "en"))
    it(`are listed as jobs on the board for ${locale} until done`, () => {
      const flat = (tree: Tree, prefix = ""): string[] => Object.entries(tree).flatMap(([k, v]) => (typeof v === "string" ? [`${prefix}${k}`] : flat(v, `${prefix}${k}.`)));
      const have = new Set(flat(json<Tree>(`src/i18n/messages/${locale}.json`)));
      const missing = flat(json<Tree>("src/i18n/messages/en.json")).filter((k) => k.startsWith("achievements.") && !have.has(k));
      const job = board.jobs.find((j) => j.kind === "ui" && j.locale === locale);
      for (const k of missing) expect(job?.keys, `${locale}: ${k}`).toContain(k);
    });
});

describe("the catalogue at /achievements.json", () => {
  const served = (async () => (await GET().json()) as AchievementCatalogue)();
  it("is served by a static route", async () => {
    expect(CATALOGUE_URL).toBe("/achievements.json");
    expect((await served).version).toBe(1);
  });
  it("has Lumenary Math under the keys its lessons have always recorded, by level", async () => {
    const math = (await served).courses.find((c) => c.key === "math")!;
    expect(math.group).toBe("mathematics");
    const keys = math.levels.flatMap((l) => l.lessons.map((x) => x.key));
    expect(keys.sort()).toEqual([...lessonSlugs()].sort());
    expect(math.levels.map((l) => l.id)).toEqual(["k2", "g3-5", "g6-8", "g9-12", "ug1", "ug2", "grad", "research"]);
    const one = math.levels[0]!.lessons[0]!;
    expect(one.exercises).toBe(new Set(getExercises(one.key, "en").exercises.map((e) => e.id)).size);
  });
  it("has every course, its lessons keyed by course path, each in its subject", async () => {
    const cat = await served;
    for (const c of getCourses()) {
      const entry = cat.courses.find((x) => x.key === c.path)!;
      expect(entry, c.path).toBeDefined();
      expect(entry.group, c.path).toBe(subjectOf(c.path));
      const lessons = entry.levels.flatMap((l) => l.lessons);
      expect(lessons.map((l) => l.key)).toEqual(c.slugs.map((s) => `${c.path}/${s}`));
      expect(lessons[0]!.exercises).toBe(new Set(getCourseExercises(c, c.slugs[0]!).map((e) => e.id)).size);
    }
    expect(subjectOf("cs/languages/rust")).toBe("programmingLanguages");
    expect(subjectOf("cs/electives/data-science")).toBe("computerScience");
    expect(subjectOf("cs")).toBe("computerScience");
  });
  it("groups courses into exactly the open subjects, and lists the Wonder Trails", async () => {
    const cat = await served;
    expect(new Set(cat.courses.map((c) => c.group))).toEqual(new Set(scientiaSubjects().open.map((s) => s.key)));
    expect(cat.trails).toEqual(trailSlugs());
  });
  it("never gives two lessons the same key", async () => {
    const keys = (await served).courses.flatMap((c) => c.levels.flatMap((l) => l.lessons.map((x) => x.key)));
    expect(new Set(keys).size).toBe(keys.length);
  });
});

describe("measured from what the site records", () => {
  const catalogue = (async () => (await GET().json()) as AchievementCatalogue)();
  const unlocked = async (store: ProgressStore) => evaluate(ACHIEVEMENTS, factsOf(store, await catalogue)).filter((r) => r.met).map((r) => r.id);
  const visit = (keys: string[]): ProgressStore => ({ ...emptyProgress(), lessons: Object.fromEntries(keys.map((k) => [k, { visitedAt: at }])) });

  it("unlocks nothing for nothing", async () => {
    expect(await unlocked(emptyProgress())).toEqual([]);
  });
  it("counts a Lumenary Math lesson and a course lesson alike", async () => {
    expect(await unlocked(visit(["collections"]))).toEqual(["first-lesson"]);
    expect(await unlocked(visit(["ee/what-is-electricity"]))).toEqual(["first-lesson"]);
    expect(await unlocked(visit(["collections", "ee/what-is-electricity", "cs/languages/rust/getting-started"]))).toContain("subjects-3");
  });
  it("needs a lesson in every open subject for all the sciences", async () => {
    const cat = await catalogue;
    const oneEach = [...new Map(cat.courses.map((c) => [c.group, c.levels[0]!.lessons[0]!.key])).values()];
    expect(await unlocked(visit(oneEach))).toContain("subjects-all");
    expect(await unlocked(visit(oneEach.slice(1)))).not.toContain("subjects-all");
  });
  it("needs three programming-language courses, not three lessons of one", async () => {
    const rust = getCourses().find((c) => c.path === "cs/languages/rust")!;
    expect(await unlocked(visit(rust.slugs.slice(0, 3).map((s) => `${rust.path}/${s}`)))).not.toContain("languages-3");
    expect(await unlocked(visit(["cs/languages/rust/getting-started", "cs/languages/python/the-python-way", "cs/languages/javascript/first-steps"]))).toContain("languages-3");
  });
  it("explores a level and a course by opening every lesson in it", async () => {
    const rust = getCourses().find((c) => c.path === "cs/languages/rust")!;
    const first = rust.course.levels[0]!.lessons.map((s) => `${rust.path}/${s}`);
    expect(await unlocked(visit(first))).toContain("level-explored");
    expect(await unlocked(visit(first))).not.toContain("course-explored");
    expect(await unlocked(visit(rust.slugs.map((s) => `${rust.path}/${s}`)))).toContain("course-explored");
  });
  it("needs a Lumenary Math lesson at every level for counting to research", async () => {
    const math = (await catalogue).courses.find((c) => c.key === "math")!;
    const oneEach = math.levels.map((l) => l.lessons[0]!.key);
    expect(await unlocked(visit(oneEach))).toContain("math-all-levels");
    expect(await unlocked(visit(oneEach.slice(0, -1)))).not.toContain("math-all-levels");
  });
  it("completes a lesson only with every exercise solved in it", async () => {
    const slug = "collections";
    const ids = getExercises(slug, "en").exercises.map((e) => e.id);
    const all = ids.reduce((s, id) => withAttempt(s, id, true, slug, at), emptyProgress());
    expect(await unlocked(all)).toContain("lesson-complete");
    const allButOne = ids.slice(1).reduce((s, id) => withAttempt(s, id, true, slug, at), emptyProgress());
    expect(await unlocked(allButOne)).not.toContain("lesson-complete");
  });
  it("counts answers from before lessons were recorded in the totals only", async () => {
    const ids = getExercises("collections", "en").exercises.map((e) => e.id);
    const old = ids.reduce((s, id) => withAttempt(s, id, true, undefined, at), emptyProgress());
    const got = await unlocked(old);
    expect(got).toContain("first-exercise");
    expect(got).not.toContain("lesson-complete");
  });
  it("never credits an exercise id two lessons share to the lesson it was not solved in", async () => {
    // "capacity-factor" is an exercise in Lumenary EE and in Lumenary ME.
    const cat = await catalogue;
    const s = withAttempt(emptyProgress(), "capacity-factor", true, "ee/renewables-and-storage", at);
    const facts = factsOf(s, cat);
    const lesson = (key: string) => facts.courses.flatMap((c) => c.lessonList).find((l) => l.key === key)!;
    expect(lesson("ee/renewables-and-storage").exercises.have).toBe(1);
    expect(lesson("me/power-plants-and-energy-conversion").exercises.have).toBe(0);
  });
  it("keeps the trails' count to the trails there are", async () => {
    const s: ProgressStore = { ...emptyProgress(), trails: Object.fromEntries(trailSlugs().map((t) => [t, { visitedAt: at }])) };
    expect(await unlocked(s)).toEqual(["first-trail", "trails-5", "trails-all"]);
  });
  it("keeps what was unlocked, with its date", async () => {
    const results = evaluate(ACHIEVEMENTS, factsOf(visit(["collections"]), await catalogue));
    expect(reconcile({}, results, at)).toEqual({ unlocked: { "first-lesson": at }, added: ["first-lesson"] });
  });
});
