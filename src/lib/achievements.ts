import {
  courseExplored,
  coursesStarted,
  exercisesSolved,
  groupsStarted,
  lessonCompleted,
  lessonsVisited,
  levelCompleted,
  levelExplored,
  levelsSampled,
  trailsVisited,
  type Achievement,
} from "./achievements-engine";

/**
 * Lumenary Scientia's achievements: small milestones read from the learner's own progress, which is
 * optional and stays in their browser (src/lib/progress.ts). They count only learning: lessons opened,
 * exercises solved, levels, subjects and Wonder Trails explored. Nothing commercial, no streaks, no
 * rankings, no deadlines. docs/achievements.md lists them.
 *
 * Ids are frozen: never rename or reuse one (they are stored in learners' browsers). Titles and
 * descriptions are `achievements.titles.<id>` and `achievements.descriptions.<id>`, group headings
 * `achievements.groups.<group>`, in src/i18n/messages.
 */
export const ACHIEVEMENTS: readonly Achievement[] = [
  { id: "first-lesson", group: "lessons", measure: lessonsVisited(1) },
  { id: "lessons-10", group: "lessons", measure: lessonsVisited(10) },
  { id: "lessons-50", group: "lessons", measure: lessonsVisited(50) },
  { id: "lessons-100", group: "lessons", measure: lessonsVisited(100) },
  { id: "first-exercise", group: "exercises", measure: exercisesSolved(1) },
  { id: "exercises-10", group: "exercises", measure: exercisesSolved(10) },
  { id: "exercises-50", group: "exercises", measure: exercisesSolved(50) },
  { id: "exercises-100", group: "exercises", measure: exercisesSolved(100) },
  { id: "exercises-500", group: "exercises", measure: exercisesSolved(500) },
  { id: "lesson-complete", group: "exercises", measure: lessonCompleted() },
  { id: "level-explored", group: "levels", measure: levelExplored() },
  { id: "level-complete", group: "levels", measure: levelCompleted() },
  { id: "course-explored", group: "levels", measure: courseExplored() },
  { id: "math-all-levels", group: "levels", measure: levelsSampled("math") },
  { id: "subjects-3", group: "subjects", measure: groupsStarted(3) },
  { id: "subjects-all", group: "subjects", measure: groupsStarted() },
  { id: "languages-3", group: "subjects", measure: coursesStarted(3, "programmingLanguages") },
  { id: "first-trail", group: "trails", measure: trailsVisited(1) },
  { id: "trails-5", group: "trails", measure: trailsVisited(5) },
  { id: "trails-all", group: "trails", measure: trailsVisited() },
];

/** Where the catalogue is served (src/app/achievements.json/route.ts). */
export const CATALOGUE_URL = "/achievements.json";
