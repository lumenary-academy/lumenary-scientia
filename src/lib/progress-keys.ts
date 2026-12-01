/**
 * Progress keys, safe on the server as well as in the browser (`progress.ts` is a client module, whose
 * functions a server component cannot call). The same as @lumenary/core's.
 *
 * Lumenary Math's lessons keep the keys they have always had, their bare slugs ("collections"); a
 * course's lesson is "<course path>/<slug>" ("cs/languages/rust/ownership"), so the two never collide.
 */

/** The progress key of a course's lesson: "<course path>/<slug>", for example "ee/what-is-electricity". */
export const lessonKey = (coursePath: string, slug: string) => `${coursePath}/${slug}`;
