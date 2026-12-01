# Achievements

Lumenary Scientia's achievements are small milestones read from the learner's own progress. They count only learning: lessons opened, exercises solved, levels, subjects and Wonder Trails explored. There is nothing commercial in them (no tutors, paid courses, purchases, sign-ups, sharing or inviting), and nothing that pressures: no streaks, no rankings, no deadlines, nothing to lose.

They are part of progress tracking, which is off by default. A learner switches it on at "My progress" (`/<locale>/progress/`); everything then stays in their browser (`localStorage`), and nothing is sent anywhere. Switching it off, or deleting saved progress, deletes the achievements too. The iOS and Android apps open the live site, so achievements work there as on the web.

## How it works

- `src/lib/progress.ts` records, while progress is on: the lessons visited (a Lumenary Math lesson by its slug, as it always has; a course's lesson, since December 2026, as `"<course path>/<slug>"`, for example `ee/what-is-electricity`), the Wonder Trails visited, and each exercise answered, with the lessons it was solved in (`in`). Exercise ids are only unique within a lesson ("capacity-factor" is in Lumenary EE and in Lumenary ME), so an exercise counts towards a lesson, level or course only where it was solved there. Answers saved before December 2026 have no lesson: they count in the totals ("Ten solutions") but not for a lesson or level.
- `src/lib/achievement-catalogue.ts` describes the site at build time: Lumenary Math by curriculum level, every course (subjects, programming languages, electives) by level, each in its subject (`subjectOf` in `src/lib/subjects.ts`), each lesson with its number of distinct exercises, and the Wonder Trails. `src/app/achievements.json/route.ts` writes it to `/achievements.json`.
- `src/lib/achievements.ts` is the list below; `src/lib/achievements-engine.ts` measures it (facts, measures, unlocking).
- `src/components/site/Achievements.tsx`: `AchievementNotice`, in the layout, checks the achievements when a page loads and whenever progress changes on it, fetching `/achievements.json` only while progress is on. A newly met achievement is stored under `lumenary:achievements:v1` with the date, and announced in a small status message (polite, silent, no motion) that stays until dismissed and links to the progress page. `AchievementList`, on the progress page, shows them all, with "X of Y unlocked", the date of each one unlocked and the progress towards each one not yet. An achievement, once unlocked, stays unlocked, even when a course gains lessons.
- `tests/achievements.test.ts` pins the ids (never rename or reuse one: learners' browsers store them), checks the wording against a list of commercial and competitive words, checks the catalogue and checks each kind of achievement against real content.

**Why its own copy.** The engine, the store and the components are the same as `@lumenary/core/achievements` (Lumenary Lingua uses that), with the same storage keys and format. Lumenary Scientia does not use @lumenary/core yet; adopting the whole core is a larger change, planned separately. Adopting it only for achievements would have meant a new dependency compiled into a site that cannot be built on a laptop, and two copies of the progress store side by side. So Scientia keeps a copy for now, and switches to the core's when it adopts the core, without losing anyone's achievements. Keep the copies in step.

## Translations

The strings are `achievements.*` in `src/i18n/messages/en.json`: titles (`achievements.titles.<id>`), descriptions (`achievements.descriptions.<id>`), group headings and the page's and notice's own words. Only English is written; other locales fall back to English, key by key, until they are translated, and Lumenary Every Nation's job board (`scripts/translation-jobs.mjs`) lists the missing keys as `ui` jobs for every locale.

## The list

| Group | Id | Title | To unlock |
| --- | --- | --- | --- |
| Lessons | `first-lesson` | First lesson | Open your first lesson, in any subject. |
| Lessons | `lessons-10` | Ten lessons | Open ten lessons. |
| Lessons | `lessons-50` | Fifty lessons | Open fifty lessons. |
| Lessons | `lessons-100` | A hundred lessons | Open a hundred lessons. |
| Exercises | `first-exercise` | First solution | Solve your first exercise. |
| Exercises | `exercises-10` | Ten solutions | Solve ten exercises. |
| Exercises | `exercises-50` | Fifty solutions | Solve fifty exercises. |
| Exercises | `exercises-100` | A hundred solutions | Solve a hundred exercises. |
| Exercises | `exercises-500` | Five hundred solutions | Solve five hundred exercises. |
| Exercises | `lesson-complete` | A whole lesson | Solve every exercise in one lesson. |
| Levels and courses | `level-explored` | A whole level, explored | Open every lesson in one level of a subject. |
| Levels and courses | `level-complete` | A whole level, solved | Solve every exercise in one level of a subject. |
| Levels and courses | `course-explored` | A whole course, explored | Open every lesson of one course: a subject, a programming language or an elective. |
| Levels and courses | `math-all-levels` | From counting to research | Open a Lumenary Math lesson at every level, from kindergarten to research. |
| Subjects | `subjects-3` | Three subjects | Open lessons in three different subjects. |
| Subjects | `subjects-all` | All the sciences | Open a lesson in every subject on Lumenary Scientia. |
| Subjects | `languages-3` | Three programming languages | Open lessons in three programming-language courses. |
| Wonder Trails | `first-trail` | First Wonder Trail | Explore a Wonder Trail, one of Lumenary Math's side paths for the curious. |
| Wonder Trails | `trails-5` | Five Wonder Trails | Explore five Wonder Trails. |
| Wonder Trails | `trails-all` | Every Wonder Trail | Explore every Wonder Trail. |

"A level", "a course" and "a lesson" mean any one of them: the progress shown is for the one nearest to done. "Subjects" are the open subjects on the front page (Lumenary Math, Chemistry, Statistics, CS, the programming languages, EE, Robotics, ME and Materials); "All the sciences" asks for one lesson in each, and grows with them.
