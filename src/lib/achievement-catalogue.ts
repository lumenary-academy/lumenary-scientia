import "server-only";
import type { AchievementCatalogue, CatalogueCourse } from "./achievements-engine";
import { getExercises, getLessonsByLevel, trailSlugs } from "./content";
import { getCourseExercises, getCourses } from "./courses";
import { lessonKey } from "./progress-keys";
import { subjectOf } from "./subjects";

const distinct = (exercises: { id: string }[]) => new Set(exercises.map((e) => e.id)).size;

/**
 * Lumenary Scientia as achievements need it (built at build time, served at /achievements.json):
 * Lumenary Math by curriculum level, with its lessons under their bare slugs (the keys its lesson pages
 * have always recorded), then every course (subjects, programming languages, electives) by level, with
 * lessons keyed "<course path>/<slug>", each in its subject, and the Wonder Trails.
 */
export function achievementCatalogue(): AchievementCatalogue {
  const math: CatalogueCourse = {
    key: "math",
    group: subjectOf("math"),
    levels: getLessonsByLevel("en").map(({ level, lessons }) => ({ id: level, lessons: lessons.map((l) => ({ key: l.slug, exercises: distinct(getExercises(l.slug, "en").exercises) })) })),
  };
  const courses = getCourses().map(
    (c): CatalogueCourse => ({
      key: c.path,
      group: subjectOf(c.path),
      levels: c.course.levels.map((level) => ({ id: level.id, lessons: level.lessons.map((slug) => ({ key: lessonKey(c.path, slug), exercises: distinct(getCourseExercises(c, slug)) })) })),
    }),
  );
  return { version: 1, courses: [math, ...courses], trails: trailSlugs() };
}
