# Lumenary Scientia

**All the sciences. Many languages. Every nation.**

Lumenary Scientia is the sciences division of Lumenary Academy, a Christian-inspired education project in three divisions. This repository, [lumenary-academy/lumenary-scientia](https://github.com/lumenary-academy/lumenary-scientia), builds its website, [scientia.lumenary.academy](https://scientia.lumenary.academy): **Lumenary Math**, **Lumenary Statistics**, **Lumenary CS** (with its programming-language courses and electives), **Lumenary EE**, **Lumenary Robotics**, **Lumenary Chemistry**, **Lumenary ME** and **Lumenary Materials**, free and open source for ever: no accounts, no third-party ads, no paid tiers.

| Subject | Where | Status |
| --- | --- | --- |
| Mathematics (**[Lumenary Math](content/math/README.md)**) | `content/math/`, `formal/`, `compute/` | Available |
| Chemistry (**Lumenary Chemistry**) | `content/chemistry/` | Available |
| Statistics (**Lumenary Statistics**) | `content/statistics/` | Available |
| Computer science (**Lumenary CS**), with programming languages from Assembly to Zig and electives | `content/cs/`, `content/cs/languages/`, `content/cs/electives/` | Available |
| Electrical engineering (**Lumenary EE**) | `content/ee/` | Available |
| Robotics (**Lumenary Robotics**) | `content/robotics/` | Available |
| Mechanical engineering (**Lumenary ME**) | `content/me/` | Available |
| Materials science (**Lumenary Materials**) | `content/materials/` | Available |
| Physics, biology and other sciences | | Pending |

## Lumenary Academy and its other divisions

The rest of Lumenary Academy is built in other repositories:

| Site | What it is | Repository |
| --- | --- | --- |
| [lumenary.academy](https://lumenary.academy) | Lumenary Academy's front page, with the three divisions and the academy-level About, Divisions and Contribute pages | [lumenary-academy/lumenary-academy](https://github.com/lumenary-academy/lumenary-academy) |
| [lingua.lumenary.academy](https://lingua.lumenary.academy) | **Lumenary Lingua**: languages, each taught through a language the learner already knows | [lumenary-academy/lumenary-lingua](https://github.com/lumenary-academy/lumenary-lingua) |
| [prep.lumenary.academy](https://prep.lumenary.academy) | **Lumenary Prep**: exam preparation as a paid service (one price per course, paid once, for lifetime access) | A separate repository |

Paying for Prep is never needed to use Scientia, and Scientia stays free and open source. Since 22 November 2026, by the owner's decision (it reverses his rule of 19 November 2026: no promotion beyond "Tutors & classes"), the front page has one bluntly disclosed section, "From the same owner", listing the owner's other projects, some of them paid, and the footer links it; no lesson ever does. See [docs/architecture.md](docs/architecture.md#lumenary-academy-lingua-and-prep). The shared library [lumenary-academy/lumenary-core](https://github.com/lumenary-academy/lumenary-core) (`@lumenary/core`), which Lumenary Lingua is built on, will be adopted here later.

This repository used to build lumenary.academy as well. Old addresses that now belong elsewhere redirect permanently (`vercel.json`): the divisions page (`/<locale>/divisions/`) to Lumenary Academy's site, and Lingua's courses (`/<locale>/lingua/…`) to Lumenary Lingua's. Lumenary Academy's site, in turn, redirects old Scientia addresses on lumenary.academy here.

## Lumenary Math

Mathematics from kindergarten counting to the first year of graduate school, every lesson taught three ways: human (intuition and proof), formal (Lean 4 + Mathlib) and computational (Python). Every topic in the curriculum has a first-draft lesson; none has yet been reviewed by a human mathematician or teacher.

**[Lumenary Math's README](content/math/README.md)** covers what exists today, the honesty notes, the Lean and Python toolchain and the curriculum documentation.

## Lumenary CS, EE, Robotics, Chemistry, ME and Materials

Computer science, electrical engineering, robotics, chemistry, mechanical engineering and materials science are **courses**: a syllabus (`course.json`) and one directory per lesson (`lesson.mdx`, `exercises.json`), rendered with the same lesson components (and the same cat guides) as Lumenary Math. Lumenary CS runs from a first program to the frontier of AI in 55 lessons across eight levels (online at `/en/cs/`), with a course for each major programming language (`/en/cs/languages/`) and electives (`/en/cs/electives/`, starting with Blockchains & Verifiable Computation). Lumenary EE (`/en/ee/`) runs from a first circuit to chips, power grids and radios, Lumenary Robotics (`/en/robotics/`) from a first moving robot to robot learning and humanoids, Lumenary Chemistry (`/en/chemistry/`) from matter and change to the research frontier, Lumenary ME (`/en/me/`) from forces and simple machines to advanced manufacturing and fusion engineering, and Lumenary Materials (`/en/materials/`) from what things are made of to battery, quantum and architected materials. Their runnable Python blocks and Python exercises run in the browser; they, and the programs in other languages (compiled and run with each language's toolchain, Verilog with Icarus Verilog and circuits with ngspice), are executed by `npm run verify:courses`. All of it is AI-drafted and awaits human review, as the pages say. [docs/courses.md](docs/courses.md) is the authoring guide.

## Quick start

Requirements: Node ≥ 22.

```bash
npm install
npm run dev               # http://localhost:3000
npm run typecheck
npm test                  # lessons, courses, widgets, graph, registry, i18n and parser tests
npm run verify:courses    # run the code in the courses' lessons (needs the Python venv, see below)
npm run build             # static export to out/
npm start                 # serve out/ at http://localhost:4173
npm run test:e2e          # browser checks against out/ (Playwright)
```

The Lean and Python checks behind Lumenary Math need their own toolchains: see [its quick start](content/math/README.md#quick-start).

## Repository layout

```
content/
  math/              Lumenary Math: knowledge graph, lessons, trails (see its README)
  cs/                Lumenary CS: course.json and lessons/<slug>/, languages/<id>/, electives/<id>/ (see docs/courses.md)
  ee/                Lumenary EE: course.json and lessons/<slug>/
  robotics/          Lumenary Robotics: course.json and lessons/<slug>/
  chemistry/         Lumenary Chemistry: course.json and lessons/<slug>/
  me/                Lumenary ME: course.json and lessons/<slug>/
  materials/         Lumenary Materials: course.json and lessons/<slug>/
  statistics/        Lumenary Statistics: course.json and lessons/<slug>/
  pages/             About, Contribute, Educators, evaluation package (MDX)
  registry/          languages.json, countries.json, glossaries/
  verification/      generated reports — never edit by hand
formal/              Lean 4 project for Lumenary Math
compute/             Python experiments for Lumenary Math, tests, verify.py, pinned requirements
src/
  app/[locale]/      routes (static export): the front page (Lumenary Scientia and its subjects), math/, cs/, ee/, robotics/, chemistry/, me/, materials/, statistics/, and the project pages
  components/        UI, lesson blocks, widgets, graph, exercises
  i18n/              locale config and message catalogues
  lib/               schemas (zod), content loaders, MDX, layout, sandbox
scripts/             verification, screenshots, static server, source hashes
tests/               vitest suites
docs/                architecture, curriculum, i18n, design, testing, licensing, roadmap
```

## Mobile apps

Lumenary Scientia is also an iOS app and an Android app ([Capacitor](https://capacitorjs.com) 8, app id `academy.lumenary.scientia`, in `ios/` and `android/`). They are online-first. The English export alone is about 1.6 GB, far too much to put in an app, so the apps open the live site, scientia.lumenary.academy, and carry only their own screens (`mobile/www/`):

- **A start screen in the reader's language.** It lists the subjects that have pages, with their one-line descriptions, in any of the six locales: the one chosen there, else the device's. Each subject opens on the site in that language. The words, the subjects and the locales come from the site's own sources through `scripts/mobile-strings.mjs` → `mobile/www/data.js` (`npm run mobile:data`); `tests/mobile-shell.test.ts` fails while data.js is out of date. The apps' few strings of their own are in `mobile/strings.json`. Their non-English versions are unreviewed machine drafts, like the rest of the site's.
- **An offline screen.** When a page cannot load for want of a connection, the apps show it with the page's address, and it opens that page again as soon as the device is back online, or on "Try again" (`ios/App/App/AppViewController.swift`, `android/…/OfflineAwareWebViewClient.java`). The site's own HTTP errors, such as its 404 page, are left to the site. Offline, the start screen says so instead of trying to load.
- **Native chrome.** Links off the site (Lumenary Lingua and Prep, the source code) open in the system browser. The safe areas are kept by the web view, since the site does not use `viewport-fit=cover`. The apps also have a splash screen and the status bar, and on iOS you swipe from the edge to go back.
- **Icons and splash screens:** `mobile/assets/`, drawn from `public/favicon.svg` (the SVG sources are in `mobile/assets/svg/`). `npm run mobile:icons` makes them into every size.

```bash
npm run mobile:sync    # data.js, then mobile/www and the plugins into ios/ and android/
npx cap open ios       # Xcode (macOS); or: npx cap open android (Android Studio, JDK 21)
```

CI (`.github/workflows/mobile.yml`) builds a debug APK and an unsigned iOS simulator app on every push to `main`, and on every pull request that touches the apps or the sources of their start screen. The release jobs (TestFlight, and a signed Android App Bundle) run on pushes to `main` and manual runs once their secrets are set: `APPLE_TEAM_ID`, `ASC_KEY_ID`, `ASC_ISSUER_ID`, `ASC_KEY_P8_BASE64`; `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD`.

### Next: true offline, by downloadable subject packs

The next step, not attempted yet, is lessons that work with no connection:

1. **Packs from the CI build.** The CI build already exports every page. After it, a step would pack each subject in each locale (`/<locale>/<subject>/…`) as one archive: its pages, the `_next` assets those pages load, the KaTeX fonts, and a manifest of files with their hashes. It would publish the archives with the release, or on a static host beside the site, with an index listing each pack's size and version.
2. **Downloads in the app.** The start screen would offer "Download for offline use" on each subject, showing its size. The app would fetch and check the archive, unpack it into its own storage, and update it when the index shows a newer version.
3. **Serving the packs.** The app would serve the unpacked files at the site's own paths, the way Lumenary Lingua's app serves its bundled export: a custom `Router` on iOS, and `shouldInterceptRequest` on Android. An unpacked subject then opens offline, and anything else falls back to the live site.
4. **Shared assets.** Each export carries its own build's `_next` assets, so packs from different builds cannot share them safely. Either a pack carries its own assets, at the cost of some duplication, or packs are only offered together, from the same build.
5. **The parts that need a server or a big download.** The in-browser Python (Pyodide) and the Lean bundles are large. They would be packs of their own, and the lessons would say plainly when a part needs them.

## Documentation

- [Architecture](docs/architecture.md) · [Design system](docs/design-system.md) · [Testing strategy](docs/testing.md) · [Courses (CS, EE, Robotics)](docs/courses.md)
- [Language registry](docs/i18n/language-registry.md) · [Translation workflow](docs/i18n/translation-workflow.md) · [Geography](docs/geography.md)
- [Licensing](docs/licensing.md) · [Roadmap](docs/roadmap.md) · [Contributing](CONTRIBUTING.md)
- [Achievements](docs/achievements.md): small milestones from the learner's optional, private progress; learning only, nothing commercial
- Lumenary Math's own documentation is listed in [its README](content/math/README.md#documentation).

## Licences

Software, Lean proofs and Python experiments: [Apache-2.0](LICENSE). Educational content (text, exercises, diagrams): [CC BY-SA 4.0](LICENSE-CONTENT). See [docs/licensing.md](docs/licensing.md).

Lumenary Scientia is part of Lumenary Academy, an independent project. No institutional endorsement is implied.
