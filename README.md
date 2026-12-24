<div align="center">

# Science: Free Interactive 3D Simulations for Physics, Chemistry and Math

**Rotate a molecule. Watch the planets move on their real orbits. Grow a crystal, bend a Möbius strip, and let the digits of π paint a picture.**
**Nine interactive science modules (eight in 3D) and seven pieces of generative number art. Free and open source, nothing to install, and they run in any browser.**

[**Open the live site: ruhrbin.site/Science**](https://ruhrbin.site/Science/) · [MIT License](LICENSE) · Built with [three.js](https://threejs.org/) (WebGL) · [Latest changes](https://github.com/RuHRabin/Science/commits/main) · [Follow @RuHRabin on X](https://x.com/RuHRabin)

[**Explore the site**](https://ruhrbin.site/Science/) · [**Modules**](#the-3d-modules) · [**Number Art**](#number-art-gallery) · [**For teachers**](#for-teachers-and-students) · [**FAQ**](#faq) · [**Contribute**](CONTRIBUTING.md)

<a href="https://ruhrbin.site/Science/"><img src="assets/preview/banner.webp" width="900" alt="Four views from the Science project: the Solar System with planets on their orbits, a 3D model of phosphorus pentachloride, a two-source wave interference pattern, and a golden-angle sunflower drawn from the number φ"></a>

</div>

---

## What is Science?

**Science is a free, open-source collection of interactive 3D simulations and visualisations for physics, chemistry and mathematics that runs in a web browser.** Each module is a single web page: a 3D scene you can rotate, zoom and control at the top, and a short illustrated article with cited sources underneath. It is built with [three.js](https://threejs.org/) and WebGL, works on desktop computers, tablets and phones, and needs no installation, account or plug-in.

The project is created and maintained by **Rakib Ul Hasan Rabin** ([@RuHRabin on GitHub](https://github.com/RuHRabin) and [on X](https://x.com/RuHRabin)), with **Arbin** checking that the science is correct. It is released under the **MIT License** and updated continuously.

### At a glance

| | |
|---|---|
| **What it is** | Interactive 3D science simulations, each with an explanatory article |
| **Subjects** | Physics, Chemistry, Mathematics, plus a gallery of generative number art |
| **Modules** | 9 interactive modules (8 in 3D, plus the 2D Fourier Series) and 7 number artworks |
| **Audience** | Secondary school and university students, teachers, science communicators, curious readers |
| **Cost** | Free, no account, no ads, no tracking |
| **Runs on** | Any modern browser with WebGL (Chrome, Edge, Firefox, Safari), on desktop and mobile |
| **Built with** | HTML, CSS and plain JavaScript, [three.js](https://threejs.org/) r128 for 3D, no build step |
| **Accuracy** | Every module cites its sources (NASA JPL, NIST, IUPAC, standard textbooks) and labels its simplifications |
| **Licence** | [MIT](LICENSE) |
| **Live site** | **https://ruhrbin.site/Science/** |

## Contents

- [The 3D modules](#the-3d-modules): [Physics](#physics) · [Chemistry](#chemistry) · [Mathematics](#mathematics)
- [Number Art gallery](#number-art-gallery)
- [Features](#features)
- [For teachers and students](#for-teachers-and-students)
- [Getting started](#getting-started)
- [How it works](#how-it-works)
- [Scientific accuracy and sources](#scientific-accuracy-and-sources)
- [FAQ](#faq)
- [Repository structure](#repository-structure)
- [Roadmap](#roadmap)
- [Contributing](#contributing) · [Credits](#credits) · [Licence](#licence) · [How to cite](#how-to-cite)

---

## The 3D modules

### Physics

<table>
<tr>
<td width="50%" valign="top">
<a href="https://ruhrbin.site/Science/Physics/solar-system/"><img src="assets/preview/solar-system.webp" alt="3D Solar System simulation showing the Sun and the planets Mercury to Neptune on their elliptical orbits"></a>

#### [Solar System: Kepler orbits in 3D](https://ruhrbin.site/Science/Physics/solar-system/)
The eight planets move on their **real elliptical orbits**, calculated each frame by solving **Kepler's equation** from NASA JPL orbital elements. The date shown is roughly where every planet really is on that day.

- Speed up time, pause, jump to any date between 1800 and 2200
- Click a planet for its distance from the Sun, orbital speed, period and eccentricity
- Switch between compressed and **true distance scale**
- Article: Kepler's three laws and how the positions are computed
</td>
<td width="50%" valign="top">
<a href="https://ruhrbin.site/Science/Physics/wave-interference/"><img src="assets/preview/wave-interference.webp" alt="3D ripple tank simulation of two-source wave interference with the nodal lines highlighted"></a>

#### [Wave Interference: a 3D ripple tank](https://ruhrbin.site/Science/Physics/wave-interference/)
Two point sources send out circular waves that add up, by **superposition**, into an **interference pattern**: lines where the water rises highest and lines where it stays almost still.

- Change the wavelength, the source separation and the **phase difference**
- Highlight the **nodal lines** and count them live
- Article: constructive and destructive interference, path difference and *d* sin θ = *m*λ, the same idea as Young's double-slit experiment
</td>
</tr>
<tr>
<td width="50%" valign="top">
<a href="https://ruhrbin.site/Science/Physics/scale-of-universe/"><img src="assets/preview/scale-of-universe.webp" alt="Four steps of the Scale of the Universe zoom: a proton, a red blood cell, Earth and the Milky Way, each labelled with its size in metres"></a>

#### [The Scale of the Universe: 62 powers of ten](https://ruhrbin.site/Science/Physics/scale-of-universe/)
Zoom from the **Planck length** (1.6 × 10⁻³⁵ m) to the **observable universe** (8.8 × 10²⁶ m), through **27 real objects**: a proton, a gold nucleus, an atom, a water molecule, DNA, a virus, a bacterium, a blood cell, a hair, an ant, a person, a blue whale, Everest, the Moon, Earth, the Sun, the Solar System, the nearest star, a globular cluster, the Milky Way and beyond.

- Every size is cited (CODATA, NASA, IAU, peer-reviewed papers) and listed in a table
- Marks what has really been measured: nothing below about 10⁻¹⁸ m has been probed
- **Compare any two objects** and see how each one compares with you
- Article: why the Planck length is not a pixel of space, and why the biggest distances are **comoving**
</td>
<td width="50%" valign="top">
</td>
</tr>
</table>

### Chemistry

<table>
<tr>
<td width="50%" valign="top">
<a href="https://ruhrbin.site/Science/Chemistry/periodic-table/"><img src="assets/preview/periodic-table.webp" alt="Elementum 3D, an interactive 3D periodic table of all 118 chemical elements colour-coded by category"></a>

#### [Elementum 3D: the interactive periodic table](https://ruhrbin.site/Science/Chemistry/periodic-table/)
All **118 chemical elements** as a 3D scene, each with its atomic number, standard atomic mass, group, period, block, electron shells and a rotatable **Bohr model**.

- **Table, Sphere, Helix and Rings** layouts (keys `G`, `S`, `H`, `R`)
- Colour by **category, s/p/d/f block or stability**, plus search by name, symbol or number
- **Play** mode: a quiz that asks you to find elements
- Direct links to any element, such as [`#Fe`](https://ruhrbin.site/Science/Chemistry/periodic-table/#Fe) for iron
</td>
<td width="50%" valign="top">
<a href="https://ruhrbin.site/Science/Chemistry/molecules/"><img src="assets/preview/molecules.webp" alt="3D ball-and-stick model of phosphorus pentachloride showing its trigonal bipyramidal molecular geometry"></a>

#### [Molecular Shapes: a 3D VSEPR viewer](https://ruhrbin.site/Science/Chemistry/molecules/)
Eleven molecules, built from **measured bond lengths and angles**: H₂O, NH₃, CH₄, CO₂, BF₃, PCl₅, SF₆, XeF₄, C₂H₄, C₂H₂ and C₆H₆.

- **Ball-and-stick** or **space-filling** (van der Waals radii), with single, double, triple and aromatic bonds
- Show **lone pairs**, bond angles, molecular shape and **polarity** (dipole moment)
- Article: how **VSEPR theory** predicts linear, trigonal planar, tetrahedral, bent and octahedral shapes
</td>
</tr>
<tr>
<td width="50%" valign="top">
<a href="https://ruhrbin.site/Science/Chemistry/crystal-lattices/"><img src="assets/preview/crystal-lattices.webp" alt="3D rock salt (sodium chloride) crystal lattice with sodium and chloride ions packed as touching spheres"></a>

#### [Crystal Lattices: unit cells in 3D](https://ruhrbin.site/Science/Chemistry/crystal-lattices/)
Seven **crystal structures**: simple cubic, body-centred cubic (BCC), face-centred cubic (FCC), hexagonal close-packed (HCP), **rock salt (NaCl)**, **caesium chloride** and **diamond**.

- Grow the lattice from 1 to 64 unit cells, and shrink or grow the atoms until they touch
- Highlight one atom's nearest neighbours to see the **coordination number**
- Compare **atoms per cell** and **packing efficiency** (from 34% for diamond to 74% for FCC and HCP)
- Article: unit cells, FCC versus HCP stacking, and the Kepler conjecture
</td>
<td width="50%" valign="top">

#### Coming next
New modules are added continuously. Ideas on the [roadmap](#roadmap) include **atomic orbitals**, **electric and magnetic field lines**, **DNA** and a **chaotic double pendulum**.

Want a topic? [**Suggest it**](https://github.com/RuHRabin/Science/issues), or [**build it**](CONTRIBUTING.md) from the starter template.
</td>
</tr>
</table>

### Mathematics

<table>
<tr>
<td width="50%" valign="top">
<a href="https://ruhrbin.site/Science/Math/platonic-solids/"><img src="assets/preview/platonic-solids.webp" alt="3D dodecahedron with its dual icosahedron overlaid, from the Platonic solids module"></a>

#### [The Five Platonic Solids](https://ruhrbin.site/Science/Math/platonic-solids/)
Tetrahedron, cube, octahedron, dodecahedron and icosahedron. The page counts vertices, edges and faces from the 3D model itself and checks **Euler's formula, V − E + F = 2**, live.

- **Explode** the faces, change their opacity, mark the vertices
- Overlay each solid's **dual** (cube ↔ octahedron, dodecahedron ↔ icosahedron)
- Article: the angle-sum proof that **there are exactly five**
</td>
<td width="50%" valign="top">
<a href="https://ruhrbin.site/Science/Math/parametric-surfaces/"><img src="assets/preview/parametric-surfaces.webp" alt="3D Möbius strip coloured orange and blue to show that it has only one side, with a normal vector arrow"></a>

#### [Surfaces: from the torus to the Klein bottle](https://ruhrbin.site/Science/Math/parametric-surfaces/)
Six famous **parametric surfaces**: sphere, torus, saddle, **Möbius strip**, **Klein bottle** and the helicoid–catenoid morph.

- Colour by **Gaussian curvature** (computed numerically), by side, or by parameter grid
- Walk a normal vector around a loop to see why a Möbius strip has **only one side**
- Morph a helicoid into a catenoid without stretching it
- Article: orientability, Gauss's *Theorema Egregium* and minimal surfaces
</td>
</tr>
<tr>
<td width="50%" valign="top">
<a href="https://ruhrbin.site/Science/Math/fourier-series/"><img src="assets/preview/fourier-series.webp" alt="A heart traced by a chain of spinning circles, from the Fourier series module"></a>

#### [Fourier Series: draw anything with circles](https://ruhrbin.site/Science/Math/fourier-series/)
Draw any shape and watch a chain of **spinning circles** redraw it. Each circle is one term of a **discrete Fourier transform**.

- Build a **square wave** from odd harmonics, 1 to 100 terms
- Watch the **Gibbs overshoot** settle near 9% and never go away
- **Hear** the harmonics as real tones with the Web Audio API
- Article: from one sine wave to any drawing, with sources back to Fourier (1822)
</td>
<td width="50%" valign="top">
</td>
</tr>
</table>

---

## Number Art gallery

<a href="https://ruhrbin.site/Science/Art/"><img src="assets/preview/number-art.webp" width="720" alt="Three generative artworks: a golden-angle sunflower, threads joining the digits of pi around a circle, and the Lorenz butterfly attractor"></a>

**[Number Art](https://ruhrbin.site/Science/Art/)** is a gallery of seven generative artworks drawn entirely by mathematics. Nothing is random and nothing is hand-drawn: each picture is one rule and one number. Change the number, and the picture changes with it.

| Artwork | The mathematics behind it |
|---|---|
| **Golden Sunflower** | Seeds placed at the golden angle, 360°/φ² ≈ 137.508° (Vogel's model of phyllotaxis) |
| **Threads of a Constant** | The first 1,000 digits of π, e, φ or √2, each digit joined to the next around a circle |
| **The Butterfly** | The Lorenz attractor (σ = 10, ρ = 28, β = 8/3): two starting points 10⁻⁶ apart drift apart, which is chaos |
| **A Walk Through π** | 6,000 steps, each in the direction digit × 36° |
| **Collatz Coral** | Thousands of 3*n* + 1 sequences grown back from 1 |
| **Harmonograph** | Two fading pendulums whose frequencies form musical ratios |
| **Ulam's Prime Spiral** | The primes laid out on a square spiral, with twin primes highlighted |

The digits of π, e, φ and √2 are computed exactly in the browser with BigInt arithmetic, and every artwork can be saved as a PNG.

---

## Features

- **Nothing to install.** Open a link and start exploring. No account, download or plug-in.
- **Mobile-friendly.** Touch controls (drag to rotate, pinch to zoom, tap to select), and control panels that fold away on small screens.
- **Real data, cited.** Orbital elements from NASA JPL, molecular geometries from NIST, lattice constants from standard references, with every source listed in the module's article.
- **Honest about simplifications.** Every article has a *Simplifications* section that says what the model leaves out or exaggerates.
- **Five colour themes.** Auto, Paper, Night, Blueprint and Chalkboard on the contents and gallery pages, remembered between visits.
- **Accessible.** Labelled controls, keyboard shortcuts, readable contrast, and support for the *reduce motion* setting, which pauses animations.
- **Fast and light.** Each module is one HTML file. Pieces pause when off screen, and repeated objects are drawn with instancing.
- **Privacy-friendly.** No analytics, cookies or third-party trackers.

## For teachers and students

The modules are designed for lessons, homework and self-study, from secondary school to first-year university.

| Topic in the syllabus | Module to open |
|---|---|
| Kepler's laws, orbits, gravitation | [Solar System](https://ruhrbin.site/Science/Physics/solar-system/) |
| Waves, superposition, interference, double-slit | [Wave Interference](https://ruhrbin.site/Science/Physics/wave-interference/) |
| Orders of magnitude, standard form, units, the size of things | [The Scale of the Universe](https://ruhrbin.site/Science/Physics/scale-of-universe/) |
| Periodic table, electron shells, groups and periods | [Elementum 3D](https://ruhrbin.site/Science/Chemistry/periodic-table/) |
| Molecular geometry, VSEPR, bond angles, polarity | [Molecular Shapes](https://ruhrbin.site/Science/Chemistry/molecules/) |
| Solid state, unit cells, ionic and metallic crystals | [Crystal Lattices](https://ruhrbin.site/Science/Chemistry/crystal-lattices/) |
| 3D geometry, polyhedra, Euler's formula | [Platonic Solids](https://ruhrbin.site/Science/Math/platonic-solids/) |
| Topology, curvature, parametric equations | [Surfaces](https://ruhrbin.site/Science/Math/parametric-surfaces/) |
| Fourier series, harmonics, sound and signals | [Fourier Series](https://ruhrbin.site/Science/Math/fourier-series/) |
| Irrational numbers, primes, chaos, the golden ratio | [Number Art](https://ruhrbin.site/Science/Art/) |

**Project a module in class**, or **embed it** in a learning platform or slide deck:

```html
<iframe src="https://ruhrbin.site/Science/Physics/solar-system/"
        title="Solar System: Kepler orbits in 3D"
        width="100%" height="600" style="border:0" allowfullscreen></iframe>
```

Because the project is MIT-licensed, you may also download it and use it offline, adapt it, or translate it for your students. Please keep the copyright notice.

## Getting started

Use the **[live site](https://ruhrbin.site/Science/)**, or run it on your own computer:

```bash
git clone https://github.com/RuHRabin/Science.git
cd Science
python3 -m http.server 8000
# then open http://localhost:8000
```

Any static file server works (for example `npx serve`). The 3D modules load three.js from the jsDelivr CDN at a pinned version with Subresource Integrity, so they need an internet connection on first load. The contents pages and the Number Art gallery need no libraries at all.

## How it works

| Piece | How it is built |
|---|---|
| **3D rendering** | [three.js](https://threejs.org/) r128 (WebGL), with OrbitControls for rotate, zoom and pan |
| **Solar System** | Kepler's equation solved with Newton's method every frame, using J2000 orbital elements. The planets' axes follow the IAU pole directions, and their faces are painted by noise shaders (Earth is a NASA map) |
| **Wave Interference** | The sum of two circular waves, with its slopes, evaluated on the graphics card for every vertex and pixel |
| **Shared look** | `assets/scene-kit.js`: light and reflections from a photographed room, soft shadows, contact shading, backdrop and labels, used by six of the 3D modules |
| **Scale of the Universe** | One logarithmic zoom value; each object is scaled by its size divided by the view width and fades out when it outgrows the screen. Earth and the Moon use NASA maps (Blue Marble, Black Marble, LRO) in custom shaders, the person is NASA's astronaut model (GLTFLoader), and the Sun is a granulation shader with limb darkening |
| **Crystal Lattices** | `InstancedMesh`, one draw call per species, for up to hundreds of atoms |
| **Platonic Solids** | A small exact convex hull, so V, E, F and the dual are computed rather than typed in |
| **Surfaces** | Gaussian curvature from finite-difference first and second fundamental forms |
| **Fourier Series** | Canvas 2D: a discrete Fourier transform of the drawn path, chained as spinning circles; the Web Audio API plays the harmonics |
| **Number Art** | Canvas 2D with digits computed by BigInt (Machin's formula for π, the factorial series for e, Newton's method for square roots) |
| **Themes** | CSS custom properties, set before first paint and kept in `localStorage` |

There is **no build step, no framework and no bundler**: every page is plain HTML, CSS and JavaScript you can read with *View source*.

## Scientific accuracy and sources

Correct information is the core promise of this project. Each module's article lists its sources, says what is simplified, and marks rounded or predicted values. The content is reviewed by the maintainers, with Arbin verifying the information.

| Module | Main sources |
|---|---|
| Solar System | E. M. Standish, *Keplerian Elements for Approximate Positions of the Major Planets*, NASA JPL; NASA *Planetary Fact Sheet* |
| Wave Interference | *The Feynman Lectures on Physics*, Vol. I ch. 29; Halliday, Resnick and Walker, *Fundamentals of Physics* |
| Scale of the Universe | CODATA 2022; NASA fact sheets; IAU 2012 and 2015 resolutions; ZEUS (2016); Angeli and Marinova (2013); Gaia DR3; Tully et al. (2014); Davis and Lineweaver (2004); Planck 2018 |
| Elementum 3D | IUPAC standard atomic weights |
| Molecular Shapes | NIST CCCBDB; *CRC Handbook of Chemistry and Physics*; Gillespie and Nyholm (1957); Bondi (1964) |
| Crystal Lattices | Kittel, *Introduction to Solid State Physics*; Shannon (1976) ionic radii; Hales (2005) |
| Platonic Solids | Euclid, *Elements* Book XIII; Coxeter, *Regular Polytopes* |
| Surfaces | do Carmo, *Differential Geometry of Curves and Surfaces*; Gauss (1827) |
| Fourier Series | Fourier (1822); Wilbraham (1848); Gibbs (1898, 1899); Hewitt and Hewitt (1979) |
| Number Art | Vogel (1979); Lorenz (1963); Stein, Ulam and Wells (1964); Lagarias (2010) |

Found an error? Please [open an issue](https://github.com/RuHRabin/Science/issues) and include a reputable source (IUPAC, NIST, NASA, a textbook or a peer-reviewed paper).

## FAQ

**What is the Science project?**
A free, open-source collection of interactive 3D simulations for physics, chemistry and mathematics. Each one runs in a web browser and comes with a short article that explains the science and cites its sources.

**Is it free?**
Yes. It is free to use, with no account, ads or tracking, and the source code is MIT-licensed.

**What can I explore right now?**
Nine modules: a Solar System with real Kepler orbits, a wave interference ripple tank, a zoom through the scale of the universe, Elementum 3D (the 3D periodic table), a VSEPR molecular shapes viewer, crystal lattices, the Platonic solids, mathematical surfaces such as the Möbius strip and Klein bottle, and Fourier series drawings made of spinning circles. The first eight are in 3D. There is also a Number Art gallery of seven generative artworks.

**Do I need to install anything?**
No. Open [ruhrbin.site/Science](https://ruhrbin.site/Science/) in any modern browser with WebGL.

**Does it work on phones and tablets?**
Yes. All modules support touch: drag to rotate, pinch to zoom, tap to select.

**Are the simulations scientifically accurate?**
They use real data (NASA JPL orbital elements, NIST molecular geometries, measured lattice constants) and cite their sources. Each article names its simplifications. For example, planet sizes are exaggerated so they are visible, and the Bohr model shows electron shells, not quantum orbitals.

**Can I use it in my classroom or embed it on my website?**
Yes. You can project it, link to it or embed it with an `<iframe>` (see [For teachers and students](#for-teachers-and-students)). The MIT License also lets you copy and adapt it, as long as you keep the copyright notice.

**Which technologies does it use?**
HTML, CSS and plain JavaScript, with three.js (WebGL) for the 3D modules and Canvas 2D for the Fourier Series and the Number Art. There is no framework and no build step.

**Why is the 3D periodic table called Elementum 3D?**
*Elementum* is Latin for "element". Elementum 3D is the project's interactive 3D periodic table of all 118 elements.

**How can I contribute?**
Report a bug, correct a fact, suggest a topic, or build a new module from the starter template. See [CONTRIBUTING.md](CONTRIBUTING.md).

## Repository structure

```text
Science/
├── index.html                  # Home page: contents, live artwork, number of the day
├── style.css                   # Shared styles and the five colour themes
├── 404.html                    # "Page not found" page
├── llms.txt                    # Plain-text project summary for AI assistants and search
├── sitemap.xml                 # Every public page and its share image, for search engines
├── CITATION.cff                # Citation metadata ("Cite this repository" on GitHub)
├── assets/
│   ├── favicon.ico, favicon.webp
│   ├── theme.js                # Theme picker
│   ├── embed.js                # The Embed button on module pages
│   ├── scene-kit.js            # Shared 3D look: lighting, reflections, backdrop, labels
│   ├── number-art.js           # Generative art engine (home page and Art/)
│   ├── light/                  # 360° photographs of light for the 3D modules (see CREDITS.md)
│   ├── solar/                  # Planet maps, clouds, stars and the Milky Way for the Solar System (see CREDITS.md)
│   ├── scale/                  # NASA Earth and Moon maps and the NASA astronaut for Scale of the Universe (see CREDITS.md)
│   ├── preview/                # README preview images (.webp)
│   └── og/                     # Link-sharing images (1200×630 .jpg) and the GitHub social preview (.png)
├── templates/
│   └── module-template.html    # Starter file for a new 3D module
├── Physics/                    # solar-system/, wave-interference/, scale-of-universe/
├── Chemistry/                  # periodic-table/ (Elementum 3D), molecules/, crystal-lattices/
├── Math/                       # platonic-solids/, parametric-surfaces/, fourier-series/
├── Art/                        # Number Art gallery
├── CONTRIBUTING.md
├── CODE_OF_CONDUCT.md
└── LICENSE
```

Each subject folder has an `index.html` that lists its modules and a `README.md`. Every module is a single `index.html` in its own lowercase, hyphenated folder; the only shared code is in `assets/`.

## Roadmap

- [x] Elementum 3D, the interactive periodic table
- [x] Physics, Chemistry and Math sections with two or more modules each
- [x] An article with sources and simplifications for every module
- [x] Colour themes and the Number Art gallery
- [x] Mobile-friendly controls and reduced-motion support
- [x] Sitemap, link-sharing images for every page and a GitHub social preview
- [ ] Optional offline mode with bundled libraries
- [ ] Translations of the articles
- [ ] More modules: electric and magnetic fields, atomic orbitals, DNA, the pendulum and chaos, fractals

Have an idea? [Suggest a topic](https://github.com/RuHRabin/Science/issues).

## Contributing

Contributions are very welcome: bug fixes, corrections, articles, translations and new modules.

1. Read [**CONTRIBUTING.md**](CONTRIBUTING.md) and the [**Code of Conduct**](CODE_OF_CONDUCT.md).
2. Fork the repository and create a branch: `git checkout -b feature/your-topic`.
3. Start a new module from [`templates/module-template.html`](templates/module-template.html).
4. Cite your sources and label your simplifications.
5. Open a pull request.

## Credits

| Name | Role |
|---|---|
| **Rakib Ul Hasan Rabin** ([@RuHRabin](https://github.com/RuHRabin)) | Creator and maintainer · [ruhrbin.site](https://ruhrbin.site) · [X @RuHRabin](https://x.com/RuHRabin) |
| **Arbin** | Co-builder; verifies that the information is correct |

Thank you to everyone who reports issues, corrects data and adds modules. Contributors are welcome to add themselves here in their pull request. 3D rendering by [three.js](https://threejs.org/) (MIT).

## Licence

Released under the **[MIT License](LICENSE)**: free to use, copy, modify and share, including in classrooms and commercial projects, as long as the copyright notice is kept.

## How to cite

GitHub shows a **"Cite this repository"** button, generated from [`CITATION.cff`](CITATION.cff). Or use:

```text
Rabin, R. U. H. (2026). Science: Interactive 3D Simulations for Physics, Chemistry and Math [Computer software].
https://github.com/RuHRabin/Science
```

---

<div align="center">

**If this project helped you learn or teach, consider giving it a ⭐ so others can find it.**

**New modules and number art are posted first on X: [follow @RuHRabin](https://x.com/RuHRabin).**

<sub>Keywords: interactive 3D science simulations · physics simulation · chemistry visualization · math visualization · 3D periodic table · Bohr model · VSEPR molecular geometry · crystal lattice unit cell · Kepler orbits solar system · wave interference ripple tank · scale of the universe · powers of ten · Planck length · Platonic solids · Möbius strip · Klein bottle · Gaussian curvature · generative art · digits of pi · golden ratio · Lorenz attractor · Ulam spiral · Collatz · three.js · WebGL · STEM education · free teaching resources</sub>

</div>
