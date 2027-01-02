# Contributing to Science

Thank you for helping build **Science**, an open-source collection of interactive 3D visualisations of scientific objects and materials, with articles that explain the science behind them. This project grows continuously, and every bug report, data correction, article and new module helps.

By taking part, you agree to follow our [Code of Conduct](CODE_OF_CONDUCT.md).

## Table of Contents

- [Ways to contribute](#ways-to-contribute)
- [Before you start](#before-you-start)
- [Local setup](#local-setup)
- [Repository layout](#repository-layout)
- [Scientific accuracy](#scientific-accuracy)
- [Guidelines for 3D modules](#guidelines-for-3d-modules)
- [Guidelines for stories and quizzes](#guidelines-for-stories-and-quizzes)
- [Guidelines for articles](#guidelines-for-articles)
- [Commit messages](#commit-messages)
- [Pull request checklist](#pull-request-checklist)
- [Review process](#review-process)
- [License of contributions](#license-of-contributions)

## Ways to contribute

- **Report a bug**: a broken control, a rendering problem, a layout issue on your phone
- **Correct information**: a wrong value, an outdated figure, a misleading explanation
- **Suggest a topic**: a scientific object or material you would like to see in 3D
- **Write an article**: a short, clear explainer that goes with a module
- **Build a module**: a new interactive 3D visualisation
- **Improve accessibility, performance or documentation**

## Before you start

1. Search the [existing issues](https://github.com/RuHRabin/Science/issues) to avoid duplicates.
2. For anything larger than a small fix, **open an issue first** to discuss the idea.
3. Keep each pull request focused on one change.

## Local setup

No build tools are required.

```bash
git clone https://github.com/<your-username>/Science.git
cd Science
python3 -m http.server 8000
# open http://localhost:8000
```

Fork the repository first, then clone your fork. Create a branch for your work:

```bash
git checkout -b feature/short-description
```

Test in at least one desktop browser and one mobile viewport (browser dev tools are fine).

## Repository layout

The repository is organised by subject. Put new work in the folder that fits best.

```text
Science/
├── index.html                  # Home page
├── assets/                     # Shared images and scripts
│   ├── ui.css                  # Colour themes, theme menu, search window, "Up next" cards
│   ├── looks.css               # The look of every lesson: typeface, colours, title card, article layout
│   ├── type.css                # All typefaces
│   ├── home/, letters.js       # Style and opening picture of the home page
│   ├── module.css              # Layout of module pages
│   ├── catalog.js              # List of all modules and learning paths
│   ├── site.js                 # Search window and offline support
│   ├── glossary.js             # Words that explain themselves
│   ├── activities.js           # Classroom activities
│   ├── vendor/, fonts/         # Libraries and typefaces, with licences
│   ├── learn.js                # Guided story, quiz, toolbar, "Up next"
│   ├── cinema.js               # Film effects: glow, sky, water, smoke, sparks, flames
│   ├── sound.js                # All sounds, made on the device, with care for phones
│   ├── workshop.js             # Toolbox: materials, arrows, labels, tabs, dragging, many objects at once
│   ├── real.js                 # The photographed look: shadows, wear, glass, mirrors, camera, scans
│   ├── comfort.js              # Sliders, folding facts, module switcher, first hint
│   ├── scene-kit.js            # Shared 3D look: lighting, reflections, backdrop, trails, sky
│   └── cover/                  # Pictures for cards and opening screens
├── templates/
│   └── module-template.html    # Copy this to start a new module
├── Physics/
│   ├── index.html              # Lists the Physics modules
│   └── <module-name>/index.html
├── Chemistry/
├── Biology/
├── Math/
├── CONTRIBUTING.md
├── CODE_OF_CONDUCT.md
├── LICENSE
└── README.md
```

### Adding a new module

1. Copy `templates/module-template.html` to `<Subject>/<module-name>/index.html`. Use a lowercase, hyphenated folder name.
2. Replace every `TODO` in the copy: title, meta description, subject, scene code, story, quiz and article.
3. Add a line to `assets/catalog.js` and a picture `assets/cover/<module-name>-s.webp` (720 × 405, without panels or text).
4. Add a list entry to `<Subject>/index.html` and to the root `index.html` (copy one that is there), and a row to `<Subject>/README.md`. The scripts of the pages do the rest: a new ball falls in Physics, a new cell grows in Biology, and Math finds a new rectangle of squares. In Chemistry, a new lesson gets a plain beaker until you draw a glass for it in `Chemistry/chemistry.js`.
   Then give the lesson a look: choose a title card (`data-opening`) and an article layout (`data-pages`) on `<body>`, and add a line with a typeface and colours at the end of `assets/looks.css`. No two lessons may share both typeface and title card. Without a look, the page still works in plain style.
5. Run `python3 .github/scripts/check_site.py --write-offline`. It checks the links and brings `offline.json` up to date, the list of files that visitors can save for offline use.
6. Explain new scientific words in `assets/glossary.js`. They become tappable in every article.
7. If you can, add a classroom activity to `assets/activities.js`. Try it yourself and check the answer in the simulation.

Changed a sample or an object in Elementum 3D (`samples.js` or `things.js`)? Run `node .github/scripts/draw_elements.js` to redraw the pictures on the cards. It needs Playwright.
8. Serve the repository locally and check the module on a desktop and a phone-sized viewport.

9. Add three missions and a few “What if” buttons to `assets/missions.js` (the format is explained at the top of `assets/play.js`). Check them with `node .github/scripts/try_missions.js http://localhost:8000/ Subject/module-name`. It needs Playwright and a local server.

Keep a module and its article together in the same folder so the visual and the explanation stay in sync.

## Scientific accuracy

Correct information is the core promise of this project. Every fact, value and explanation should be one a reader can check.

- **Cite reputable sources**: IUPAC, NIST, peer-reviewed papers, standard university textbooks, or official agency data (for example NASA, CERN).
- **Include the source** in your pull request description, and in the article when you add one.
- **Label simplifications.** If a model is a teaching aid (for example the Bohr model), say so.
- **Label predicted, estimated or rounded values** instead of presenting them as exact.
- **Use consistent units and spelling** within a module. Name the unit next to every number.
- **Do not copy text** from books, papers or websites. Write in your own words and cite the source.

Scientific changes are reviewed by the maintainers, including Arbin, who helps verify that the information in this repository is correct. Expect questions about sources, and please do not take them personally. They exist to keep the content trustworthy.

## Guidelines for 3D modules

- **Self-contained.** A module should open and run with no build step. A single HTML file is preferred where practical.
- **Photographed look.** `assets/real.js` works by itself: see-through `MeshPhysicalMaterial` becomes real glass, and all solid materials get soft shadows and slight wear. Use `Workshop.skin("oak", 2)` for photographed materials, `Workshop.table(radius, y)` for a table with reflections, `Real.prop(name)` for scanned things and `Real.trees(count)` for trees. New pictures must be free (CC0) and listed in the `CREDITS.md` of their folder.
- **Shared look.** Use `assets/scene-kit.js` (already set up in the template) for lighting, reflections, contact shading, backdrop, labels, glowing trails and the star sky, so all modules look like one family.
- **Shared tools.** `assets/workshop.js` has short helpers for things that most modules need: materials, arrows, labels, tabs, draggable objects and thousands of equal objects at once. Its first lines list them all. `Physics/collisions/` is a good example of a page that uses it.
- **Big scenes.** `assets/cinema.js` has the effects of the most realistic modules: `film` (glow and tone curve), `sky`, `water`, `puffs` (smoke), `sparks`, `flame` and `sound`. For sound, load `assets/sound.js` too: the speaker button appears by itself, and it agrees with a check box with the id `loud`. Never connect to the loudspeaker yourself. They cost more time per picture, so use them only where they help to understand something. No light may flash more than three times per second, and nothing may flash when the visitor prefers reduced motion. `Chemistry/fire/` is a good example.
- **Mobile-friendly.** Support touch (drag to rotate, pinch to zoom, tap to select) and small screens. Avoid hover-only interactions.
- **Performance.** Keep draw calls, texture sizes and geometry light enough for mid-range phones. Reuse geometries and materials, dispose of what you no longer need, and avoid creating new WebGL contexts repeatedly.
- **Time-based animation.** Use elapsed time, not fixed per-frame steps, so speed is the same on 60 Hz and 120 Hz screens.
- **Accessibility.** Give controls readable labels, keep text legible with enough contrast, support keyboard use where possible, and respect `prefers-reduced-motion`.
- **No outside requests.** The site must work offline and must not contact other websites. Libraries live in `assets/vendor/<name>-<version>/` with their licence, fonts in `assets/fonts/`.
- **No secrets or tracking.** Do not add API keys, analytics or third-party trackers.
- **Readable code.** Format your code (Prettier is fine) and use clear names. Long unformatted lines make reviews and diffs hard.
- **Page basics.** Include a descriptive `<title>`, a meta description and `lang` attribute, and a short plain-text description of what the module shows.

## Guidelines for stories and quizzes

`assets/learn.js` gives every module a guided story and a quiz. Its first lines explain the format.

- A **story** is five to nine short steps. Each step moves the page's real controls (`set`, `tab`), so the reader always sees the true simulation and can stop and play at any point.
- Say one thing per step, in plain words, in two or three sentences. Start with what the reader sees, then say why. End with something to try.
- A **quiz** has three questions about ideas, not about numbers to remember. Every answer explains itself (`why`).
- Everything the story shows must also be in the article, with a source.

## Guidelines for articles

- Write for a curious general reader. Explain terms the first time you use them.
- Start with a short summary of what the reader will learn.
- Link to the related 3D module and say what to look for in it.
- End with a **Sources** list.
- Keep the tone clear and friendly. Prefer short paragraphs.

## Commit messages

Write short, specific messages in the imperative mood.

```text
Fix search shortcuts firing while typing
Add crystal lattice module to Chemistry
Correct atomic mass of technetium (cite: IUPAC 2021)
```

## Pull request checklist

Before you open a pull request, check that:

- [ ] The change is focused and described clearly
- [ ] It runs locally with no console errors
- [ ] It works on a mobile-sized screen
- [ ] Scientific claims have sources, and simplifications are labelled
- [ ] New libraries are included in `assets/vendor/` at an exact version, with their licence
- [ ] You wrote or adapted all content yourself (or it is properly licensed and credited)
- [ ] You have read the [Code of Conduct](CODE_OF_CONDUCT.md)

## Review process

1. A maintainer will look at your pull request, usually within a few days.
2. Scientific content is checked for accuracy and sourcing.
3. You may be asked for changes. This is normal and part of keeping quality high.
4. Once approved, your work is merged and will appear on the live site.

## License of contributions

By submitting a contribution, you agree that it is released under the project's [MIT License](LICENSE).

## Questions?

Open a [discussion or issue](https://github.com/RuHRabin/Science/issues), or visit [ruhrbin.site](https://ruhrbin.site). Thank you for helping make science easier to see.
