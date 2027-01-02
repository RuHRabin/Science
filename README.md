<div align="center">

# Science: Free Interactive 3D Simulations for Physics, Chemistry, Biology and Math

**Orbit a black hole. Unzip a strand of DNA. Turn a tesseract. Raise a solar storm, melt a crystal, and let the digits of π paint a picture.**
**Ninety interactive science modules with guided stories, missions, quizzes and classroom activities, and nine pieces of generative number art. Free and open source, nothing to install, and it also works offline.**

[**Open the live site: ruhrbin.site/Science**](https://ruhrbin.site/Science/) · [MIT License](LICENSE) · Built with [three.js](https://threejs.org/) (WebGL) · [Latest changes](https://github.com/RuHRabin/Science/commits/main) · [Follow @RuHRabin on X](https://x.com/RuHRabin)

[**Explore the site**](https://ruhrbin.site/Science/) · [**Modules**](#the-3d-modules) · [**Number Art**](#number-art-gallery) · [**For teachers**](#for-teachers-and-students) · [**FAQ**](#faq) · [**Contribute**](CONTRIBUTING.md)

<a href="https://ruhrbin.site/Science/"><img src="assets/preview/banner.webp" width="900" alt="The word Science built from seven objects: a strand of DNA, a magnet, a rocket, an abacus, a molecule, the Earth cut open and a crystal"></a>

</div>

---

## What is Science?

**Science is a free, open-source collection of interactive 3D simulations and visualisations for physics, chemistry, biology and mathematics that runs in a web browser.** Each module is a single web page: a 3D scene you can rotate, zoom and control at the top, and a short illustrated article with cited sources underneath. It is built with [three.js](https://threejs.org/) and WebGL, works on desktop computers, tablets and phones, and needs no installation, account or plug-in.

The project is created and maintained by **Rakib Ul Hasan Rabin** ([@RuHRabin on GitHub](https://github.com/RuHRabin) and [on X](https://x.com/RuHRabin)), with **Arbin** checking that the science is correct. It is released under the **MIT License** and updated continuously.

### At a glance

| | |
|---|---|
| **What it is** | Interactive 3D science simulations, each with an explanatory article |
| **Subjects** | Physics, Chemistry, Biology, Mathematics, plus a gallery of generative number art |
| **Modules** | 90 interactive modules (89 in 3D, plus the 2D Fourier Series), 9 number artworks, 91 classroom activities and a glossary |
| **Audience** | Secondary school and university students, teachers, science communicators, curious readers |
| **Cost** | Free, no account, no ads, no tracking |
| **Runs on** | Any modern browser with WebGL (Chrome, Edge, Firefox, Safari), on desktop and mobile |
| **Built with** | HTML, CSS and plain JavaScript, [three.js](https://threejs.org/) r128 for 3D, no build step |
| **Accuracy** | Every module cites its sources (NASA JPL, NIST, IUPAC, standard textbooks) and labels its simplifications |
| **Licence** | [MIT](LICENSE) |
| **Live site** | **https://ruhrbin.site/Science/** |

## Contents

- [The 3D modules](#the-3d-modules): [Physics](#physics) · [Chemistry](#chemistry) · [Biology](#biology) · [Mathematics](#mathematics)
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
<a href="https://ruhrbin.site/Science/Physics/electric-fields/"><img src="assets/preview/electric-fields.webp" alt="Field lines arching between a positive and a negative charge above a landscape of voltage"></a>

#### [Electric Fields: charges and voltage](https://ruhrbin.site/Science/Physics/electric-fields/)
Drag charges with your finger and watch the **field lines** rearrange. The **voltage** appears as a landscape of hills and valleys.

- Measure field strength and voltage anywhere with a marker (**Coulomb's law**)
- Dipole, equal charges, unequal charges and a **capacitor**
- Release a test charge and watch it roll downhill
</td>
<td width="50%" valign="top">
<a href="https://ruhrbin.site/Science/Physics/rainbow/"><img src="assets/preview/rainbow.webp" alt="A double rainbow over fields, calculated from the refraction of light in raindrops"></a>

#### [Light and Rainbows: refraction](https://ruhrbin.site/Science/Physics/rainbow/)
Split white light with a **prism**, send a ray through a **raindrop**, then lower the Sun and watch the **rainbow** rise.

- Measured refractive indices for water and two kinds of glass
- Find the limit at 42° that makes the bow, and the second bow with reversed colours
- Total internal reflection, dispersion and Alexander's dark band
</td>
</tr>
<tr>
<td width="50%" valign="top">
<a href="https://ruhrbin.site/Science/Physics/black-hole/"><img src="assets/preview/black-hole.webp" alt="Black hole with a glowing disk whose far side is bent up over the shadow by gravity"></a>

#### [Black Hole: light in curved space](https://ruhrbin.site/Science/Physics/black-hole/)
A **ray-traced black hole**. For every pixel the page follows a light ray backwards through curved spacetime (Schwarzschild's solution of Einstein's equations).

- See the **shadow**, the **photon ring** and the far side of the disk arching over the top
- Switch **light bending** and **Doppler beaming** off and on to see what each one does
- Compare M87*, Sagittarius A* and Cygnus X-1, and aim a single ray of light
</td>
<td width="50%" valign="top">
<a href="https://ruhrbin.site/Science/Physics/aurora/"><img src="assets/preview/aurora.webp" alt="Green aurora curtains with red tops around the night side of Earth, seen from orbit"></a>

#### [Aurora: Earth's magnetic field](https://ruhrbin.site/Science/Physics/aurora/)
Launch a real proton into Earth's dipole field and solve the **Lorentz force** live: it spirals, bounces between **magnetic mirrors** and drifts around the planet.

- Change energy, height, launch angle and charge
- Raise a **solar storm** (Kp 0 to 9) and watch the auroral oval move
- Article: radiation belts, the loss cone and what gives the aurora its colours
</td>
</tr>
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
<a href="https://ruhrbin.site/Science/Physics/double-pendulum/"><img src="assets/preview/double-pendulum.webp" alt="Steel double pendulum with a glowing trail and a fan of near-identical copies"></a>

#### [Double Pendulum: chaos](https://ruhrbin.site/Science/Physics/double-pendulum/)
**41 pendulums** start within a ten-thousandth of a degree of each other. Seconds later they have nothing in common.

- Watch the gap grow exponentially on a live graph and read off the **Lyapunov exponent**
- Pull the trail back in time to see the whole motion as a sculpture
- The energy check shows that the chaos is real, not a computer error
</td>
</tr>
</table>

**Ten more physics modules**

<table>
<tr>
<td width="20%" valign="top"><a href="https://ruhrbin.site/Science/Physics/projectiles/"><img src="assets/cover/projectiles-s.webp" alt="Curved flight paths of balls thrown at different angles over a green field."></a><br><b><a href="https://ruhrbin.site/Science/Physics/projectiles/">Projectiles</a></b><br>Throw a ball on five worlds and find the best angle.</td>
<td width="20%" valign="top"><a href="https://ruhrbin.site/Science/Physics/collisions/"><img src="assets/cover/collisions-s.webp" alt="Five steel balls on strings, the last one flying up after a hit."></a><br><b><a href="https://ruhrbin.site/Science/Physics/collisions/">Collisions</a></b><br>Newton&#x27;s cradle and crashing carts: what never changes?</td>
<td width="20%" valign="top"><a href="https://ruhrbin.site/Science/Physics/pendulum-waves/"><img src="assets/cover/pendulum-waves-s.webp" alt="A row of glowing balls on strings that swing in the shape of a wave."></a><br><b><a href="https://ruhrbin.site/Science/Physics/pendulum-waves/">Pendulum Waves</a></b><br>Fifteen pendulums, one rule, a dancing wave.</td>
<td width="20%" valign="top"><a href="https://ruhrbin.site/Science/Physics/gyroscope/"><img src="assets/cover/gyroscope-s.webp" alt="A spinning brass gyroscope that leans sideways on a stand without falling."></a><br><b><a href="https://ruhrbin.site/Science/Physics/gyroscope/">Gyroscope</a></b><br>A spinning wheel that refuses to fall.</td>
<td width="20%" valign="top"><a href="https://ruhrbin.site/Science/Physics/floating/"><img src="assets/cover/floating-s.webp" alt="A block of ice floating in a glass tank with most of it below the water."></a><br><b><a href="https://ruhrbin.site/Science/Physics/floating/">Floating and Sinking</a></b><br>Why does a ship float when a nail sinks?</td>
</tr>
<tr>
<td width="20%" valign="top"><a href="https://ruhrbin.site/Science/Physics/doppler/"><img src="assets/cover/doppler-s.webp" alt="Ripples squeezed in front of a small jet and stretched out behind it."></a><br><b><a href="https://ruhrbin.site/Science/Physics/doppler/">Doppler Effect</a></b><br>Hear the pitch drop, then break the sound barrier.</td>
<td width="20%" valign="top"><a href="https://ruhrbin.site/Science/Physics/lenses/"><img src="assets/cover/lenses-s.webp" alt="Light rays from a candle that pass through a glass lens and meet on the other side."></a><br><b><a href="https://ruhrbin.site/Science/Physics/lenses/">Lenses</a></b><br>Turn a candle upside down with a piece of glass.</td>
<td width="20%" valign="top"><a href="https://ruhrbin.site/Science/Physics/electric-motor/"><img src="assets/cover/electric-motor-s.webp" alt="A copper coil that turns between a red and a blue magnet."></a><br><b><a href="https://ruhrbin.site/Science/Physics/electric-motor/">Electric Motor</a></b><br>One machine: electricity in, motion out, or the other way.</td>
<td width="20%" valign="top"><a href="https://ruhrbin.site/Science/Physics/relativity/"><img src="assets/cover/relativity-s.webp" alt="Two clocks made of mirrors, with a light flash that moves on a zigzag path in one."></a><br><b><a href="https://ruhrbin.site/Science/Physics/relativity/">Special Relativity</a></b><br>Fly at almost the speed of light and come home younger.</td>
<td width="20%" valign="top"><a href="https://ruhrbin.site/Science/Physics/seasons/"><img src="assets/cover/seasons-s.webp" alt="Earth with a tilted axis, half in sunlight, half in the dark."></a><br><b><a href="https://ruhrbin.site/Science/Physics/seasons/">Seasons and the Moon</a></b><br>Why is it warm in summer? Not because the Sun is nearer.</td>
</tr>
</table>

**Five big scenes: physics**

<table>
<tr>
<td width="20%" valign="top"><a href="https://ruhrbin.site/Science/Physics/rocket/"><img src="assets/cover/rocket-s.webp" alt="A white rocket rising on a bright flame above the curved Earth."></a><br><b><a href="https://ruhrbin.site/Science/Physics/rocket/">Rocket Launch</a></b><br>Ride a rocket from the launch pad into orbit.</td>
<td width="20%" valign="top"><a href="https://ruhrbin.site/Science/Physics/lightning/"><img src="assets/cover/lightning-s.webp" alt="A branched lightning bolt strikes a tower in a dark landscape in the rain."></a><br><b><a href="https://ruhrbin.site/Science/Physics/lightning/">Lightning</a></b><br>See how a bolt finds its way, and where you are safe.</td>
<td width="20%" valign="top"><a href="https://ruhrbin.site/Science/Physics/tsunami/"><img src="assets/cover/tsunami-s.webp" alt="A cross-section of the sea with a tsunami that grows as it runs up a beach with small houses."></a><br><b><a href="https://ruhrbin.site/Science/Physics/tsunami/">Tsunami</a></b><br>One metre high at sea, a wall of water at the beach.</td>
<td width="20%" valign="top"><a href="https://ruhrbin.site/Science/Physics/earthquakes/"><img src="assets/cover/earthquakes-s.webp" alt="Three buildings of different height sway on shaking ground."></a><br><b><a href="https://ruhrbin.site/Science/Physics/earthquakes/">Earthquakes</a></b><br>Shake a city, then look inside the Earth.</td>
<td width="20%" valign="top"><a href="https://ruhrbin.site/Science/Physics/star-life/"><img src="assets/cover/star-life-s.webp" alt="A huge glowing star with a boiling surface in front of a starry sky."></a><br><b><a href="https://ruhrbin.site/Science/Physics/star-life/">Life of a Star</a></b><br>From a cloud of gas to a black hole, in one minute.</td>
</tr>
</table>

**Two more physics modules**

<table>
<tr>
<td width="50%" valign="top"><a href="https://ruhrbin.site/Science/Physics/circuits/"><img src="assets/cover/circuits-s.webp" alt="Three glowing lamps on a workbench, joined by copper wires to a battery."></a><br><b><a href="https://ruhrbin.site/Science/Physics/circuits/">Electric Circuits</a></b><br>Three lamps, one battery, and a fuse that knows when to give up.</td>
<td width="50%" valign="top"><a href="https://ruhrbin.site/Science/Physics/sound/"><img src="assets/cover/sound-s.webp" alt="A loudspeaker sends bands of crowded air, shown as glowing dots, towards the right."></a><br><b><a href="https://ruhrbin.site/Science/Physics/sound/">Sound</a></b><br>See the air move, then make a string sing.</td>
</tr>
</table>

**Four new physics modules**

<table>
<tr>
<td width="25%" valign="top"><a href="https://ruhrbin.site/Science/Physics/volcano/"><img src="assets/cover/volcano-s.webp" alt="A volcano at dusk throws out glowing lava, and a red river runs down its side."></a><br><b><a href="https://ruhrbin.site/Science/Physics/volcano/">Volcanoes</a></b><br>Mix your own magma: a glowing river or a giant explosion.</td>
<td width="25%" valign="top"><a href="https://ruhrbin.site/Science/Physics/roller-coaster/"><img src="assets/cover/roller-coaster-s.webp" alt="A red roller coaster train races through a loop on a track above a green meadow."></a><br><b><a href="https://ruhrbin.site/Science/Physics/roller-coaster/">Roller Coaster</a></b><br>No engine, only height. Will it make the loop?</td>
<td width="25%" valign="top"><a href="https://ruhrbin.site/Science/Physics/flight/"><img src="assets/cover/flight-s.webp" alt="Lines of coloured smoke flow around a wing in a wind tunnel, faster above it than below."></a><br><b><a href="https://ruhrbin.site/Science/Physics/flight/">How Wings Fly</a></b><br>Seventy tonnes on thin air, until you tilt too far.</td>
<td width="25%" valign="top"><a href="https://ruhrbin.site/Science/Physics/double-slit/"><img src="assets/cover/double-slit-s.webp" alt="Glowing dots gather into bright stripes on a dark screen behind a wall with two slits."></a><br><b><a href="https://ruhrbin.site/Science/Physics/double-slit/">Quantum Double Slit</a></b><br>One particle, two slits, and it goes through both.</td>
</tr>
</table>

### Chemistry

<table>
<tr>
<td width="50%" valign="top">
<a href="https://ruhrbin.site/Science/Chemistry/reactions/"><img src="assets/preview/reactions.webp" alt="Red and blue molecules swapping small yellow atoms in a glass box"></a>

#### [Chemical Reactions: collisions and balance](https://ruhrbin.site/Science/Chemistry/reactions/)
Molecules crash and swap atoms. Speed and **equilibrium** are not programmed in. They come out of the collisions.

- Change temperature, **activation energy** and the energy released
- Add a **catalyst**: faster, but the same balance
- Compare the counted share of successful crashes with the **Arrhenius** formula
</td>
<td width="50%" valign="top">
<a href="https://ruhrbin.site/Science/Chemistry/atomic-orbitals/"><img src="assets/preview/atomic-orbitals.webp" alt="Orange and blue lobes of a hydrogen 4f orbital"></a>

#### [Atomic Orbitals: s, p, d, f and g](https://ruhrbin.site/Science/Chemistry/atomic-orbitals/)
The **exact wave functions of hydrogen**, up to the fifth shell, drawn three ways: a cloud, the 90% surface, or thousands of single **measurements**.

- Colour by the sign of the wave, and cut a quarter away to see hidden nodes
- Radial distribution graph, energy and average distance
- Article: why the periodic table has its shape
</td>
</tr>
<tr>
<td width="50%" valign="top">
<a href="https://ruhrbin.site/Science/Chemistry/periodic-table/"><img src="assets/preview/periodic-table.webp" alt="Elementum 3D: realistic 3D samples of gold, bismuth, sulfur, neon, mercury, osmium, iodine and copper"></a>

#### [Elementum 3D: see what every element looks like](https://ruhrbin.site/Science/Chemistry/periodic-table/)
All **118 chemical elements** with a realistic 3D sample on every card. Open one and see it in five ways, or press *Show me* and watch.

- **Look** (gas tubes, crystals, flame colours), **Heat** (melt and boil it, with its atoms magnified beside it), **Atom**, **Weight** (a balance with bottles of water) and **Uses** (an everyday object, with a label where the element is)
- The table can show solids, liquids and gases **at any temperature**, or grow into **towers** by density, melting point, atom size and more
- Table, sphere, helix and rings, search, and a find-the-element game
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
<a href="https://ruhrbin.site/Science/Chemistry/states-of-matter/"><img src="assets/preview/states-of-matter.webp" alt="Argon atoms in a glass box, a liquid drop with single atoms evaporating"></a>

#### [States of Matter: melting argon](https://ruhrbin.site/Science/Chemistry/states-of-matter/)
A real **molecular dynamics** simulation of 343 argon atoms. Nothing about melting or boiling is programmed in. It just happens.

- Heat a crystal to a liquid and a gas, and cool it back down
- Live speeds of the atoms against the **Maxwell–Boltzmann** curve
- Turn the attraction between atoms off and see why it matters
</td>
</tr>
</table>

**Ten more chemistry modules**

<table>
<tr>
<td width="20%" valign="top"><a href="https://ruhrbin.site/Science/Chemistry/bonding/"><img src="assets/cover/bonding-s.webp" alt="Two glowing atoms that share a cloud of electrons between them."></a><br><b><a href="https://ruhrbin.site/Science/Chemistry/bonding/">Chemical Bonds</a></b><br>Atoms give, share or pool their electrons.</td>
<td width="20%" valign="top"><a href="https://ruhrbin.site/Science/Chemistry/acids-bases/"><img src="assets/cover/acids-bases-s.webp" alt="A row of glass beakers with liquids from red over violet to green and yellow."></a><br><b><a href="https://ruhrbin.site/Science/Chemistry/acids-bases/">Acids and Bases</a></b><br>A rainbow of colours from red cabbage juice.</td>
<td width="20%" valign="top"><a href="https://ruhrbin.site/Science/Chemistry/battery/"><img src="assets/cover/battery-s.webp" alt="Two glass beakers with metal plates, joined by a wire with a glowing lamp."></a><br><b><a href="https://ruhrbin.site/Science/Chemistry/battery/">Battery</a></b><br>Two metals, two solutions and a lamp that glows.</td>
<td width="20%" valign="top"><a href="https://ruhrbin.site/Science/Chemistry/dissolving/"><img src="assets/cover/dissolving-s.webp" alt="A small cube of salt that loses ions to the water molecules around it."></a><br><b><a href="https://ruhrbin.site/Science/Chemistry/dissolving/">Dissolving</a></b><br>Salt disappears in water. Where does it go?</td>
<td width="20%" valign="top"><a href="https://ruhrbin.site/Science/Chemistry/gas-laws/"><img src="assets/cover/gas-laws-s.webp" alt="A glass cylinder full of flying molecules under a steel piston."></a><br><b><a href="https://ruhrbin.site/Science/Chemistry/gas-laws/">Gas Laws</a></b><br>Squeeze it, heat it, count the hits.</td>
</tr>
<tr>
<td width="20%" valign="top"><a href="https://ruhrbin.site/Science/Chemistry/water-ice/"><img src="assets/cover/water-ice-s.webp" alt="Water molecules in the open six-sided honeycomb pattern of ice."></a><br><b><a href="https://ruhrbin.site/Science/Chemistry/water-ice/">Water and Ice</a></b><br>Why does ice float? Look at the holes.</td>
<td width="20%" valign="top"><a href="https://ruhrbin.site/Science/Chemistry/carbon/"><img src="assets/cover/carbon-s.webp" alt="A football-shaped molecule made of 60 carbon atoms."></a><br><b><a href="https://ruhrbin.site/Science/Chemistry/carbon/">The Faces of Carbon</a></b><br>One atom, five worlds: from pencil to diamond.</td>
<td width="20%" valign="top"><a href="https://ruhrbin.site/Science/Chemistry/polymers/"><img src="assets/cover/polymers-s.webp" alt="A tangle of colourful chain molecules that is pulled apart by two clamps."></a><br><b><a href="https://ruhrbin.site/Science/Chemistry/polymers/">Plastics and Rubber</a></b><br>Build a plastic, then pull on it.</td>
<td width="20%" valign="top"><a href="https://ruhrbin.site/Science/Chemistry/soap/"><img src="assets/cover/soap-s.webp" alt="A soap bubble with bands of pink, green and gold."></a><br><b><a href="https://ruhrbin.site/Science/Chemistry/soap/">Soap</a></b><br>A molecule with two minds, and a rainbow bubble.</td>
<td width="20%" valign="top"><a href="https://ruhrbin.site/Science/Chemistry/radioactivity/"><img src="assets/cover/radioactivity-s.webp" alt="A cube of glowing atoms, some of which have already decayed."></a><br><b><a href="https://ruhrbin.site/Science/Chemistry/radioactivity/">Radioactivity</a></b><br>A thousand atoms, pure chance, and a strict law.</td>
</tr>
</table>

**Four big scenes: chemistry**

<table>
<tr>
<td width="20%" valign="top"><a href="https://ruhrbin.site/Science/Chemistry/fire/"><img src="assets/cover/fire-s.webp" alt="A candle flame in a dark room, yellow at the top and blue at the foot."></a><br><b><a href="https://ruhrbin.site/Science/Chemistry/fire/">Fire</a></b><br>Inside a candle flame, and how to put a fire out.</td>
<td width="20%" valign="top"><a href="https://ruhrbin.site/Science/Chemistry/fireworks/"><img src="assets/cover/fireworks-s.webp" alt="Red, green and golden fireworks burst over a dark lake and are mirrored in it."></a><br><b><a href="https://ruhrbin.site/Science/Chemistry/fireworks/">Fireworks</a></b><br>Every colour in the night sky is a metal.</td>
<td width="20%" valign="top"><a href="https://ruhrbin.site/Science/Chemistry/greenhouse/"><img src="assets/cover/greenhouse-s.webp" alt="The Earth with yellow sunlight coming in and red heat rays that are caught by the air."></a><br><b><a href="https://ruhrbin.site/Science/Chemistry/greenhouse/">The Greenhouse Effect</a></b><br>How a few molecules keep the Earth warm.</td>
<td width="20%" valign="top"><a href="https://ruhrbin.site/Science/Chemistry/snowflakes/"><img src="assets/cover/snowflakes-s.webp" alt="A six-armed snow crystal like cut glass, lit blue and violet in the dark."></a><br><b><a href="https://ruhrbin.site/Science/Chemistry/snowflakes/">Snowflakes</a></b><br>Grow a snow crystal, arm by arm.</td>
</tr>
</table>

**Two more chemistry modules**

<table>
<tr>
<td width="50%" valign="top"><a href="https://ruhrbin.site/Science/Chemistry/electrolysis/"><img src="assets/cover/electrolysis-s.webp" alt="Two upside-down glass tubes in a beaker fill with bubbles of gas, twice as much on one side."></a><br><b><a href="https://ruhrbin.site/Science/Chemistry/electrolysis/">Electrolysis</a></b><br>Split water in two, then dress a key in copper.</td>
<td width="50%" valign="top"><a href="https://ruhrbin.site/Science/Chemistry/distillation/"><img src="assets/cover/distillation-s.webp" alt="A glass flask over a flame, joined by a cooler to a second flask in which clear drops collect."></a><br><b><a href="https://ruhrbin.site/Science/Chemistry/distillation/">Distillation</a></b><br>Boil it, cool it, and take a mixture apart.</td>
</tr>
</table>

### Biology

<table>
<tr>
<td width="33%" valign="top"><a href="https://ruhrbin.site/Science/Biology/cell/"><img src="assets/cover/cell-s.webp" alt="A cut-open animal cell with a nucleus and colourful organelles."></a><br><b><a href="https://ruhrbin.site/Science/Biology/cell/">The Cell</a></b><br>The tiny city inside you, and a search game.</td>
<td width="33%" valign="top"><a href="https://ruhrbin.site/Science/Biology/heart/"><img src="assets/cover/heart-s.webp" alt="A beating human heart, cut open so that its four chambers can be seen."></a><br><b><a href="https://ruhrbin.site/Science/Biology/heart/">The Heart</a></b><br>Look inside a beating heart, then learn to save one.</td>
<td width="33%" valign="top"><a href="https://ruhrbin.site/Science/Biology/neuron/"><img src="assets/cover/neuron-s.webp" alt="A glowing nerve cell with many branches and a long, insulated cable."></a><br><b><a href="https://ruhrbin.site/Science/Biology/neuron/">Nerve Cells</a></b><br>Fire a nerve cell and test your own reaction.</td>
</tr>
<tr>
<td width="33%" valign="top"><a href="https://ruhrbin.site/Science/Biology/evolution/"><img src="assets/cover/evolution-s.webp" alt="Beetles of many colours crawl over a forest floor."></a><br><b><a href="https://ruhrbin.site/Science/Biology/evolution/">Evolution</a></b><br>You are the bird. Watch a species change.</td>
<td width="33%" valign="top"><a href="https://ruhrbin.site/Science/Biology/leaf/"><img src="assets/cover/leaf-s.webp" alt="A block cut out of a leaf with green cells, a vein and rays of sunlight."></a><br><b><a href="https://ruhrbin.site/Science/Biology/leaf/">The Leaf</a></b><br>Make sugar out of light, air and water.</td>
<td width="33%" valign="top"><a href="https://ruhrbin.site/Science/Biology/blood-oxygen/"><img src="assets/cover/blood-oxygen-s.webp" alt="Bright red, doughnut-shaped blood cells float through a blood vessel."></a><br><b><a href="https://ruhrbin.site/Science/Biology/blood-oxygen/">Blood and Oxygen</a></b><br>Ride through a blood vessel, from the lungs to a muscle.</td>
</tr>
</table>

<table>
<tr>
<td width="33%" valign="top"><a href="https://ruhrbin.site/Science/Biology/cell-division/"><img src="assets/cover/cell-division-s.webp" alt="A glowing cell in the middle of its division: green threads pull coloured chromosomes to both sides."></a><br><b><a href="https://ruhrbin.site/Science/Biology/cell-division/">Cell Division</a></b><br>One cell becomes two, or four that are all different.</td>
<td width="33%" valign="top"><a href="https://ruhrbin.site/Science/Biology/immune-system/"><img src="assets/cover/immune-system-s.webp" alt="Golden Y-shaped antibodies cling to spiky red viruses above a layer of cells, and a large white blood cell eats them."></a><br><b><a href="https://ruhrbin.site/Science/Biology/immune-system/">The Immune System</a></b><br>Follow one infection, from the first virus to the last.</td>
<td width="33%" valign="top"><a href="https://ruhrbin.site/Science/Biology/foxes-rabbits/"><img src="assets/cover/foxes-rabbits-s.webp" alt="Rabbits and foxes on a green meadow with brown patches where the grass has been eaten."></a><br><b><a href="https://ruhrbin.site/Science/Biology/foxes-rabbits/">Foxes and Rabbits</a></b><br>Grass, rabbits, foxes, and nobody in charge.</td>
</tr>
</table>

<table>
<tr>
<td width="50%" valign="top"><a href="https://ruhrbin.site/Science/Biology/eye/"><img src="assets/cover/eye-s.webp" alt="An eye cut in half: rays of light from a small tree run through the pupil and the lens and draw it upside down on the back wall."></a><br><b><a href="https://ruhrbin.site/Science/Biology/eye/">The Eye</a></b><br>Everything you have ever seen came in here, upside down.</td>
<td width="50%" valign="top"><a href="https://ruhrbin.site/Science/Biology/heredity/"><img src="assets/cover/heredity-s.webp" alt="Yellow and green peas, smooth and wrinkled, sorted into heaps next to a wooden tray with four fields."></a><br><b><a href="https://ruhrbin.site/Science/Biology/heredity/">Heredity</a></b><br>Two yellow peas, one green child. How?</td>
</tr>
</table>

<table>
<tr>
<td width="60%" valign="top">
<a href="https://ruhrbin.site/Science/Biology/dna/"><img src="assets/preview/dna.webp" alt="DNA double helix, partly unzipped, with coloured base pairs"></a>

#### [DNA: the genetic code](https://ruhrbin.site/Science/Biology/dna/)
A B-DNA double helix in the right proportions, with the real start of the human **insulin** and **haemoglobin** genes.

- Type your own sequence, **unzip** it or take out the twist
- Read it **codon by codon** into RNA and protein
- See the single letter that causes **sickle-cell disease**
</td>
</tr>
</table>

### Mathematics

<table>
<tr>
<td width="50%" valign="top">
<a href="https://ruhrbin.site/Science/Math/probability/"><img src="assets/preview/probability.webp" alt="Golden balls piling up in a bell shape under a triangle of steel pins"></a>

#### [Probability: the Galton board](https://ruhrbin.site/Science/Math/probability/)
Every bounce is a coin toss, yet a thousand balls always draw the same **bell curve**.

- Up to 14 rows, any chance from 10% to 90%, one ball or thousands
- Show **Pascal's triangle** on the pins and the **binomial distribution** on the heap
- Average and standard deviation, measured and predicted
</td>
<td width="50%" valign="top">
<a href="https://ruhrbin.site/Science/Math/calculus/"><img src="assets/preview/calculus.webp" alt="A curve spun around its axis into a vase made of thin discs"></a>

#### [Calculus: slope, area, volume](https://ruhrbin.site/Science/Math/calculus/)
The two questions behind calculus: how fast is it changing, and how much is there?

- Bring two points together and see the **derivative** appear
- Fill an area with strips and watch the sum approach the **integral**
- Spin the curve into a solid and add up its discs
</td>
</tr>
<tr>
<td width="50%" valign="top">
<a href="https://ruhrbin.site/Science/Math/fractals/"><img src="assets/preview/fractals.webp" alt="Spirals deep inside the Mandelbrot set"></a>

#### [Fractals: Mandelbrot, Julia and a 3D bulb](https://ruhrbin.site/Science/Math/fractals/)
Zoom a **quadrillion times** into the Mandelbrot set. The page keeps one point with 36 digits and works out every pixel from it (perturbation).

- Touch a point to see **its path** and find the rhythm of each bulb
- Turn any spot into its **Julia set**
- Fly around the 3D **Mandelbulb**
</td>
<td width="50%" valign="top">
<a href="https://ruhrbin.site/Science/Math/fourth-dimension/"><img src="assets/preview/fourth-dimension.webp" alt="Curved golden and violet shadow of a 120-cell"></a>

#### [The Fourth Dimension: the tesseract and friends](https://ruhrbin.site/Science/Math/fourth-dimension/)
All **six regular 4D shapes**, from the 5-cell to the 120-cell, as rotating 3D shadows or as slices through our space.

- Turn a **tesseract** through the 4th direction and follow one of its eight cubes
- Pass a shape through our world, as in *Flatland*
- Corners, edges, faces and cells are counted from the model and checked with Euler's formula in 4D
</td>
</tr>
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

**Five new mathematics modules**

<table>
<tr>
<td width="50%" valign="top"><a href="https://ruhrbin.site/Science/Math/map-projections/"><img src="assets/cover/map-projections-s.webp" alt="The globe half unrolled into a flat map of the world, with equal circles that grow towards the poles."></a><br><b><a href="https://ruhrbin.site/Science/Math/map-projections/">Flat Maps</a></b><br>Unroll the Earth and see who gets too large.</td>
<td width="50%" valign="top"><a href="https://ruhrbin.site/Science/Math/sorting/"><img src="assets/cover/sorting-s.webp" alt="Glowing bars of different heights in rainbow colours, half of them already in order."></a><br><b><a href="https://ruhrbin.site/Science/Math/sorting/">Sorting</a></b><br>Four recipes for order, and one of them is slow.</td>
</tr>
</table>

<table>
<tr>
<td width="33%" valign="top"><a href="https://ruhrbin.site/Science/Math/secret-codes/"><img src="assets/cover/secret-codes-s.webp" alt="Two golden rings with the alphabet, one inside the other, turned against each other on a wooden table."></a><br><b><a href="https://ruhrbin.site/Science/Math/secret-codes/">Secret Codes</a></b><br>Turn Caesar's wheel, break his code, meet the public key.</td>
<td width="33%" valign="top"><a href="https://ruhrbin.site/Science/Math/neural-network/"><img src="assets/cover/neural-network-s.webp" alt="A glowing landscape of hills and valleys bends around orange and blue balls."></a><br><b><a href="https://ruhrbin.site/Science/Math/neural-network/">Neural Networks</a></b><br>It starts with nonsense and learns from its mistakes.</td>
<td width="33%" valign="top"><a href="https://ruhrbin.site/Science/Math/tilings/"><img src="assets/cover/tilings-s.webp" alt="A floor of blue and golden diamond tiles in a star pattern with fivefold symmetry that never repeats."></a><br><b><a href="https://ruhrbin.site/Science/Math/tilings/">Tilings</a></b><br>Three shapes fit, seven do not, and two never repeat.</td>
</tr>
</table>

**Ten more mathematics modules**

<table>
<tr>
<td width="20%" valign="top"><a href="https://ruhrbin.site/Science/Math/pythagoras/"><img src="assets/cover/pythagoras-s.webp" alt="A triangle with three glass squares, one of them filled with blue water."></a><br><b><a href="https://ruhrbin.site/Science/Math/pythagoras/">Pythagoras</a></b><br>Pour one square into two and see the proof.</td>
<td width="20%" valign="top"><a href="https://ruhrbin.site/Science/Math/trigonometry/"><img src="assets/cover/trigonometry-s.webp" alt="A glowing corkscrew with one wave on the wall behind it and one on the floor."></a><br><b><a href="https://ruhrbin.site/Science/Math/trigonometry/">Sine and Cosine</a></b><br>A corkscrew that casts two waves as shadows.</td>
<td width="20%" valign="top"><a href="https://ruhrbin.site/Science/Math/vectors/"><img src="assets/cover/vectors-s.webp" alt="Two arrows in space, with a third one that stands upright on the area between them."></a><br><b><a href="https://ruhrbin.site/Science/Math/vectors/">Vectors</a></b><br>Grab two arrows, add them, multiply them.</td>
<td width="20%" valign="top"><a href="https://ruhrbin.site/Science/Math/matrices/"><img src="assets/cover/matrices-s.webp" alt="A colourful cube inside a grid that is being sheared by a matrix."></a><br><b><a href="https://ruhrbin.site/Science/Math/matrices/">Matrices</a></b><br>Nine numbers that move all of space.</td>
<td width="20%" valign="top"><a href="https://ruhrbin.site/Science/Math/conic-sections/"><img src="assets/cover/conic-sections-s.webp" alt="A glass cone cut by a tilted plane, with a glowing ellipse along the cut."></a><br><b><a href="https://ruhrbin.site/Science/Math/conic-sections/">Conic Sections</a></b><br>Four famous curves from one cone.</td>
</tr>
<tr>
<td width="20%" valign="top"><a href="https://ruhrbin.site/Science/Math/golden-spiral/"><img src="assets/cover/golden-spiral-s.webp" alt="A sunflower head whose seeds form two sets of spirals."></a><br><b><a href="https://ruhrbin.site/Science/Math/golden-spiral/">The Golden Angle</a></b><br>A sunflower that never learned to count.</td>
<td width="20%" valign="top"><a href="https://ruhrbin.site/Science/Math/primes/"><img src="assets/cover/primes-s.webp" alt="A square spiral of numbers in which the prime numbers stand out as glowing towers."></a><br><b><a href="https://ruhrbin.site/Science/Math/primes/">Prime Numbers</a></b><br>Let the multiples fall. What remains cannot be split.</td>
<td width="20%" valign="top"><a href="https://ruhrbin.site/Science/Math/strange-attractors/"><img src="assets/cover/strange-attractors-s.webp" alt="A glowing butterfly-shaped tangle of curves, the Lorenz attractor."></a><br><b><a href="https://ruhrbin.site/Science/Math/strange-attractors/">Strange Attractors</a></b><br>Three equations draw an endless butterfly.</td>
<td width="20%" valign="top"><a href="https://ruhrbin.site/Science/Math/game-of-life/"><img src="assets/cover/game-of-life-s.webp" alt="A tower of glowing cells that shows how a pattern changed from layer to layer."></a><br><b><a href="https://ruhrbin.site/Science/Math/game-of-life/">Game of Life</a></b><br>Two rules, no player, endless surprises.</td>
<td width="20%" valign="top"><a href="https://ruhrbin.site/Science/Math/pi/"><img src="assets/cover/pi-s.webp" alt="A circle cut into coloured slices that are laid out almost as a rectangle."></a><br><b><a href="https://ruhrbin.site/Science/Math/pi/">Pi</a></b><br>Roll it, slice it, trap it, or let it rain.</td>
</tr>
</table>

**Five big scenes: mathematics**

<table>
<tr>
<td width="20%" valign="top"><a href="https://ruhrbin.site/Science/Math/landscapes/"><img src="assets/cover/landscapes-s.webp" alt="Snowy mountains made by a formula stand at a calm sea in evening light."></a><br><b><a href="https://ruhrbin.site/Science/Math/landscapes/">Mountains from Numbers</a></b><br>A mountain range made of dice and one formula.</td>
<td width="20%" valign="top"><a href="https://ruhrbin.site/Science/Math/flocking/"><img src="assets/cover/flocking-s.webp" alt="A dark cloud of birds twists in the evening sky above a lake."></a><br><b><a href="https://ruhrbin.site/Science/Math/flocking/">Bird Flocks</a></b><br>A thousand birds, three rules, no leader.</td>
<td width="20%" valign="top"><a href="https://ruhrbin.site/Science/Math/epidemic/"><img src="assets/cover/epidemic-s.webp" alt="A crowd of small figures on a square in evening light, some of them glowing red."></a><br><b><a href="https://ruhrbin.site/Science/Math/epidemic/">Epidemics</a></b><br>See how an illness spreads, and how a crowd protects itself.</td>
<td width="20%" valign="top"><a href="https://ruhrbin.site/Science/Math/shortest-path/"><img src="assets/cover/shortest-path-s.webp" alt="A golden route glows through the streets of a city at night."></a><br><b><a href="https://ruhrbin.site/Science/Math/shortest-path/">Finding the Way</a></b><br>How your map finds the way home.</td>
<td width="20%" valign="top"><a href="https://ruhrbin.site/Science/Math/exponential-growth/"><img src="assets/cover/exponential-growth-s.webp" alt="A chessboard with small heaps of rice that double from square to square."></a><br><b><a href="https://ruhrbin.site/Science/Math/exponential-growth/">The Power of Doubling</a></b><br>From one grain of rice to a mountain, and what it does to money.</td>
</tr>
</table>

## Number Art gallery

<a href="https://ruhrbin.site/Science/Art/"><img src="assets/preview/number-art.webp" width="720" alt="Three generative artworks: a golden-angle sunflower, threads joining the digits of pi around a circle, and the Lorenz butterfly attractor"></a>

**[Number Art](https://ruhrbin.site/Science/Art/)** is a gallery of nine generative artworks drawn entirely by mathematics. Nothing is random and nothing is hand-drawn: each picture is one rule and one number. Change the number, and the picture changes with it.

| Artwork | The mathematics behind it |
|---|---|
| **Golden Sunflower** | Seeds placed at the golden angle, 360°/φ² ≈ 137.508° (Vogel's model of phyllotaxis) |
| **Threads of a Constant** | The first 1,000 digits of π, e, φ or √2, each digit joined to the next around a circle |
| **The Butterfly** | The Lorenz attractor (σ = 10, ρ = 28, β = 8/3): two starting points 10⁻⁶ apart drift apart, which is chaos |
| **A Walk Through π** | 6,000 steps, each in the direction digit × 36° |
| **Collatz Coral** | Thousands of 3*n* + 1 sequences grown back from 1 |
| **Harmonograph** | Two fading pendulums whose frequencies form musical ratios |
| **Ulam's Prime Spiral** | The primes laid out on a square spiral, with twin primes highlighted |
| **Apollonian Gasket** | Circles that all touch, by Descartes' theorem: every curvature is a whole number |
| **Penrose Tiling** | Two diamond tiles that cover the plane and never repeat, cut in the golden ratio |

The digits of π, e, φ and √2 are computed exactly in the browser with BigInt arithmetic, and every artwork can be saved as a PNG.

---

## Features

- **Guided stories.** Nineteen modules can tell their own story: press *Story* and the page moves its own controls, step by step, with an optional voice (only voices installed on your device are used). The Scale of the Universe has its own cinematic journey.
- **Looks like a photograph.** Real wood, stone and brick, rooms photographed all around, glass that bends light, scanned lab equipment on the table. Slow devices switch extras off by themselves, and the menu offers *Picture quality*: automatic, best or fast.
- **Four clear ways to use a page.** Explore, Story, Missions and Read stand at the top, or at the thumb on phones. The title opens all other modules of the subject.
- **Missions with stars.** Eighty-eight modules have two or three small tasks each, such as “save a life: 10 pushes in the right rhythm”. There are hints, a “Show me” button, “What if…?” buttons and a little confetti. The stars stay on your device.
- **Simple first.** Each page starts with its most important controls. The rest is one click away.
- **Cinema mode.** Press C, and the scene fills the screen while the camera circles slowly.
- **Quizzes that explain.** Eighty-nine modules end with three questions, and every answer says why. Elementum 3D has its own element quiz.
- **Learning paths.** Five routes on the home page lead from atoms to life, out into space, through fields and light, through order and chaos, and into the fourth dimension.
- **Works offline.** Every page you open keeps working without internet. *Save everything* on the home page stores the whole site (about 20 MB), and it can be installed like an app.
- **Search from anywhere.** Press `/` on any page to find modules, words and activities.
- **Words that explain themselves.** Tap a dotted word in an article, or open the [glossary](https://ruhrbin.site/Science/Glossary/).
- **Save a picture, start again, share the view.** All in the menu with the three dots.
- **Links that remember.** Set up a view, press the link button, and share exactly what you see. *Embed* keeps the settings too.
- **Nothing to install.** Open a link and start exploring. No account, download or plug-in.
- **Mobile-friendly.** Touch controls (drag to rotate, pinch to zoom, tap to select), and control panels that fold away on small screens.
- **Real data, cited.** Orbital elements from NASA JPL, molecular geometries from NIST, lattice constants from standard references, with every source listed in the module's article.
- **Honest about simplifications.** Every article has a *Simplifications* section that says what the model leaves out or exaggerates.
- **No two pages look alike.** The home page spells its name with seven 3D objects. In Physics, the lessons are balls that fall with the gravity of five worlds. In Chemistry, each one stands on a shelf in its own glass. In Biology, they are cells of a living tissue. In Math, they fill a rectangle with squares of which no two have the same size. Every lesson has a title card, a typeface and colours of its own. The controls stay in the same place everywhere.
- **Nine colour themes for reading.** Auto wears the colours of the lesson. Paper, Old book, Night, Aurora, Ember, Blueprint, Chalkboard and High contrast are for everyone who prefers the same colours on every lesson. The choice is remembered between visits.
- **Accessible.** Labelled controls, keyboard shortcuts, readable contrast, and support for the *reduce motion* setting, which pauses animations.
- **Fast and light.** Each module is one HTML file plus a few small shared scripts. Repeated objects are drawn with instancing, and slow devices get a simpler picture automatically.
- **Privacy-friendly.** No analytics, cookies or trackers, and no requests to other websites: libraries and fonts are part of this repository. Your theme, visited modules and quiz results stay in your own browser.

## For teachers and students

The modules are designed for lessons, homework and self-study, from secondary school to first-year university.

| Topic in the syllabus | Module to open |
|---|---|
| Electric charge, field, voltage, capacitors | [Electric Fields](https://ruhrbin.site/Science/Physics/electric-fields/) |
| Refraction, dispersion, optics | [Light and Rainbows](https://ruhrbin.site/Science/Physics/rainbow/) |
| Gravity, relativity, black holes | [Black Hole](https://ruhrbin.site/Science/Physics/black-hole/) |
| Magnetic fields, Lorentz force, the aurora | [Aurora](https://ruhrbin.site/Science/Physics/aurora/) |
| Mechanics, energy, chaos | [Double Pendulum](https://ruhrbin.site/Science/Physics/double-pendulum/) |
| Kepler's laws, orbits, gravitation | [Solar System](https://ruhrbin.site/Science/Physics/solar-system/) |
| Waves, superposition, interference, double-slit | [Wave Interference](https://ruhrbin.site/Science/Physics/wave-interference/) |
| Orders of magnitude, standard form, units, the size of things | [The Scale of the Universe](https://ruhrbin.site/Science/Physics/scale-of-universe/) |
| Projectile motion, gravity, air resistance | [Projectiles](https://ruhrbin.site/Science/Physics/projectiles/) |
| Momentum, kinetic energy, elastic and inelastic collisions | [Collisions](https://ruhrbin.site/Science/Physics/collisions/) |
| Periodic motion, the pendulum, frequency and phase | [Pendulum Waves](https://ruhrbin.site/Science/Physics/pendulum-waves/) |
| Torque, angular momentum, precession | [Gyroscope](https://ruhrbin.site/Science/Physics/gyroscope/) |
| Density, buoyancy, Archimedes' principle | [Floating and Sinking](https://ruhrbin.site/Science/Physics/floating/) |
| Sound, the Doppler effect, shock waves | [Doppler Effect](https://ruhrbin.site/Science/Physics/doppler/) |
| Lenses, images, the eye, glasses | [Lenses](https://ruhrbin.site/Science/Physics/lenses/) |
| Magnetic force, induction, motors and generators | [Electric Motor](https://ruhrbin.site/Science/Physics/electric-motor/) |
| Special relativity, time dilation, length contraction | [Special Relativity](https://ruhrbin.site/Science/Physics/relativity/) |
| Seasons, day length, phases of the Moon, eclipses | [Seasons and the Moon](https://ruhrbin.site/Science/Physics/seasons/) |
| Rockets, momentum, orbits, gravity | [Rocket Launch](https://ruhrbin.site/Science/Physics/rocket/) |
| Electricity in nature, speed of sound, safety | [Lightning](https://ruhrbin.site/Science/Physics/lightning/) |
| Waves, wave speed, natural hazards | [Tsunami](https://ruhrbin.site/Science/Physics/tsunami/) |
| Resonance, seismic waves, structure of the Earth | [Earthquakes](https://ruhrbin.site/Science/Physics/earthquakes/) |
| Stars, fusion, the origin of the elements | [Life of a Star](https://ruhrbin.site/Science/Physics/star-life/) |
| Current, voltage, resistance, series and parallel circuits | [Electric Circuits](https://ruhrbin.site/Science/Physics/circuits/) |
| Sound waves, pitch, loudness, standing waves, music | [Sound](https://ruhrbin.site/Science/Physics/sound/) |
| Volcanoes, magma, plate tectonics, natural hazards | [Volcanoes](https://ruhrbin.site/Science/Physics/volcano/) |
| Energy conservation, friction, circular motion, g-forces | [Roller Coaster](https://ruhrbin.site/Science/Physics/roller-coaster/) |
| Forces, pressure, lift, aerodynamics | [How Wings Fly](https://ruhrbin.site/Science/Physics/flight/) |
| Quantum physics, wave-particle duality, interference | [Quantum Double Slit](https://ruhrbin.site/Science/Physics/double-slit/) |
| Quantum mechanics, orbitals, quantum numbers | [Atomic Orbitals](https://ruhrbin.site/Science/Chemistry/atomic-orbitals/) |
| Reaction rate, activation energy, equilibrium, catalysts | [Chemical Reactions](https://ruhrbin.site/Science/Chemistry/reactions/) |
| Kinetic theory, melting, boiling, gases | [States of Matter](https://ruhrbin.site/Science/Chemistry/states-of-matter/) |
| Periodic table, electron shells, groups and periods | [Elementum 3D](https://ruhrbin.site/Science/Chemistry/periodic-table/) |
| Molecular geometry, VSEPR, bond angles, polarity | [Molecular Shapes](https://ruhrbin.site/Science/Chemistry/molecules/) |
| Solid state, unit cells, ionic and metallic crystals | [Crystal Lattices](https://ruhrbin.site/Science/Chemistry/crystal-lattices/) |
| Ionic, covalent and metallic bonds, electronegativity | [Chemical Bonds](https://ruhrbin.site/Science/Chemistry/bonding/) |
| Acids, bases, pH, titration | [Acids and Bases](https://ruhrbin.site/Science/Chemistry/acids-bases/) |
| Redox reactions, galvanic cells, voltage | [Battery](https://ruhrbin.site/Science/Chemistry/battery/) |
| Solutions, solubility, ions in water | [Dissolving](https://ruhrbin.site/Science/Chemistry/dissolving/) |
| Ideal gas law, pressure, kinetic theory | [Gas Laws](https://ruhrbin.site/Science/Chemistry/gas-laws/) |
| Hydrogen bonds, states of water, density anomaly | [Water and Ice](https://ruhrbin.site/Science/Chemistry/water-ice/) |
| Allotropes, structure and properties | [The Faces of Carbon](https://ruhrbin.site/Science/Chemistry/carbon/) |
| Polymers, plastics, elasticity | [Plastics and Rubber](https://ruhrbin.site/Science/Chemistry/polymers/) |
| Surfactants, micelles, thin-film interference | [Soap](https://ruhrbin.site/Science/Chemistry/soap/) |
| Half-life, radiocarbon dating, chain reactions | [Radioactivity](https://ruhrbin.site/Science/Chemistry/radioactivity/) |
| Combustion, the fire triangle, fire safety | [Fire](https://ruhrbin.site/Science/Chemistry/fire/) |
| Flame colours, emission spectra, energy levels | [Fireworks](https://ruhrbin.site/Science/Chemistry/fireworks/) |
| Greenhouse effect, climate, infrared light, molecular vibrations | [The Greenhouse Effect](https://ruhrbin.site/Science/Chemistry/greenhouse/) |
| Crystal growth, water vapour, symmetry | [Snowflakes](https://ruhrbin.site/Science/Chemistry/snowflakes/) |
| Electrolysis, Faraday's law, electroplating, hydrogen | [Electrolysis](https://ruhrbin.site/Science/Chemistry/electrolysis/) |
| Separating mixtures, boiling, condensation, purity | [Distillation](https://ruhrbin.site/Science/Chemistry/distillation/) |
| Genes, the genetic code, mutations | [DNA](https://ruhrbin.site/Science/Biology/dna/) |
| Oxygen transport, haemoglobin, carbon monoxide | [Blood and Oxygen](https://ruhrbin.site/Science/Biology/blood-oxygen/) |
| Cells, organelles, plant and animal cells | [The Cell](https://ruhrbin.site/Science/Biology/cell/) |
| The heart, blood flow, first aid | [The Heart](https://ruhrbin.site/Science/Biology/heart/) |
| Nerve cells, the brain, reaction time | [Nerve Cells](https://ruhrbin.site/Science/Biology/neuron/) |
| Evolution, natural selection, camouflage | [Evolution](https://ruhrbin.site/Science/Biology/evolution/) |
| Photosynthesis, plants, limiting factors | [The Leaf](https://ruhrbin.site/Science/Biology/leaf/) |
| Mitosis, meiosis, chromosomes, inheritance | [Cell Division](https://ruhrbin.site/Science/Biology/cell-division/) |
| Immune system, antibodies, vaccines, viruses | [The Immune System](https://ruhrbin.site/Science/Biology/immune-system/) |
| Ecosystems, food chains, populations, carrying capacity | [Foxes and Rabbits](https://ruhrbin.site/Science/Biology/foxes-rabbits/) |
| The eye, light and lenses, colour vision, senses | [The Eye](https://ruhrbin.site/Science/Biology/eye/) |
| Genetics, Mendel's rules, dominant and recessive, probability | [Heredity](https://ruhrbin.site/Science/Biology/heredity/) |
| Probability, binomial and normal distribution | [Probability](https://ruhrbin.site/Science/Math/probability/) |
| Derivatives, integrals, solids of rotation | [Calculus](https://ruhrbin.site/Science/Math/calculus/) |
| Complex numbers, iteration, fractals | [Fractals](https://ruhrbin.site/Science/Math/fractals/) |
| Higher dimensions, projections, sections | [The Fourth Dimension](https://ruhrbin.site/Science/Math/fourth-dimension/) |
| 3D geometry, polyhedra, Euler's formula | [Platonic Solids](https://ruhrbin.site/Science/Math/platonic-solids/) |
| Topology, curvature, parametric equations | [Surfaces](https://ruhrbin.site/Science/Math/parametric-surfaces/) |
| Fourier series, harmonics, sound and signals | [Fourier Series](https://ruhrbin.site/Science/Math/fourier-series/) |
| Pythagoras' theorem, proof, distance in space | [Pythagoras](https://ruhrbin.site/Science/Math/pythagoras/) |
| Sine, cosine, tangent, radians | [Sine and Cosine](https://ruhrbin.site/Science/Math/trigonometry/) |
| Vectors, dot product, cross product | [Vectors](https://ruhrbin.site/Science/Math/vectors/) |
| Matrices, determinant, eigenvectors | [Matrices](https://ruhrbin.site/Science/Math/matrices/) |
| Circle, ellipse, parabola, hyperbola | [Conic Sections](https://ruhrbin.site/Science/Math/conic-sections/) |
| Fibonacci numbers, golden ratio, irrational numbers | [The Golden Angle](https://ruhrbin.site/Science/Math/golden-spiral/) |
| Prime numbers, factors, the prime number theorem | [Prime Numbers](https://ruhrbin.site/Science/Math/primes/) |
| Chaos, differential equations, attractors | [Strange Attractors](https://ruhrbin.site/Science/Math/strange-attractors/) |
| Cellular automata, algorithms, emergence | [Game of Life](https://ruhrbin.site/Science/Math/game-of-life/) |
| Circles, circumference, area, Monte Carlo method | [Pi](https://ruhrbin.site/Science/Math/pi/) |
| Fractals, noise, fractal dimension | [Mountains from Numbers](https://ruhrbin.site/Science/Math/landscapes/) |
| Algorithms, emergence, vectors | [Bird Flocks](https://ruhrbin.site/Science/Math/flocking/) |
| Exponential growth, SIR model, vaccination | [Epidemics](https://ruhrbin.site/Science/Math/epidemic/) |
| Graphs, algorithms, computer science | [Finding the Way](https://ruhrbin.site/Science/Math/shortest-path/) |
| Exponential growth, powers, compound interest | [The Power of Doubling](https://ruhrbin.site/Science/Math/exponential-growth/) |
| Spheres, map projections, scale, great circles | [Flat Maps](https://ruhrbin.site/Science/Math/map-projections/) |
| Algorithms, sorting, efficiency, computer science | [Sorting](https://ruhrbin.site/Science/Math/sorting/) |
| Modular arithmetic, primes, cryptography, frequency | [Secret Codes](https://ruhrbin.site/Science/Math/secret-codes/) |
| Artificial intelligence, functions, optimisation, data | [Neural Networks](https://ruhrbin.site/Science/Math/neural-network/) |
| Angles, polygons, symmetry, irrational numbers | [Tilings](https://ruhrbin.site/Science/Math/tilings/) |
| Irrational numbers, primes, chaos, the golden ratio | [Number Art](https://ruhrbin.site/Science/Art/) |

**[Ninety-one ready-made activities](https://ruhrbin.site/Science/Teach/)** open a simulation with the right settings, ask a real question and come with a checked answer. You can print them.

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

Any static file server works (for example `npx serve`). Nothing is loaded from other websites: [three.js](https://threejs.org/) r128 and the Spectral typeface are included in `assets/`, so the project also runs without internet.

## How it works

| Piece | How it is built |
|---|---|
| **3D rendering** | [three.js](https://threejs.org/) r128 (WebGL), with OrbitControls for rotate, zoom and pan |
| **Electric Fields** | Field lines followed with fourth-order Runge–Kutta from evenly spread starting points, as many as the charge demands; the landscape is evaluated on the graphics card |
| **Light and Rainbows** | Ray tracing with measured (Sellmeier) refractive indices; the bows are summed from two million rays, with surface reflection and the width of the Sun |
| **Chemical Reactions** | Hard spheres; a collision reacts if its energy along the line of centres exceeds the barrier |
| **Probability** | One random choice per pin; counts compared with the exact binomial distribution |
| **Calculus** | Strips and discs summed live and compared with exact formulas |
| **Offline use** | A service worker (`sw.js`) takes the newest file when there is a connection and the saved copy when there is none |
| **Black Hole** | A fragment shader integrates the Schwarzschild light path for every pixel and adds the thin-disk temperature, Doppler and gravity shifts where it meets the disk |
| **Aurora** | The relativistic Lorentz force in a dipole field, solved with the Boris method; the curtains are folded ribbons between 95 and 330 km |
| **Double Pendulum** | Fourth-order Runge–Kutta with steps of 0.5 ms for all 41 copies |
| **Atomic Orbitals** | Exact radial and angular parts in a float texture, ray-marched; dots are drawn by sampling the exact distribution |
| **States of Matter** | Lennard-Jones forces, velocity Verlet and a Langevin thermostat |
| **Fractals** | Perturbation with a BigInt reference orbit and rebasing; the Mandelbulb is sphere-traced |
| **The Fourth Dimension** | Edges are rotated, projected and thickened in 4D by the vertex shader; slices cut every cell into a polygon |
| **Solar System** | Kepler's equation solved with Newton's method every frame, using J2000 orbital elements. The planets' axes follow the IAU pole directions, and their faces are painted by noise shaders (Earth is a NASA map) |
| **Wave Interference** | The sum of two circular waves, with its slopes, evaluated on the graphics card for every vertex and pixel |
| **Photographed look** | `assets/real.js` improves every scene: soft shadows that spread with distance, worn surfaces, glass and water that bend the picture behind them, mirroring tables, depth of field and film grain. The materials (`assets/surface`), rooms (`assets/light`) and lab things (`assets/props`) are photographs and 3D scans of real places and objects, free under CC0 |
| **Shared look** | `assets/scene-kit.js`: renderer, camera, light from the photographed room, backdrop, labels and glowing trails |
| **Stories and quizzes** | `assets/learn.js`: a story is a list of steps that set the page's own controls, so it always shows the real simulation |
| **Scale of the Universe** | One logarithmic zoom value; each object is scaled by its size divided by the view width and fades out when it outgrows the screen. Earth and the Moon use NASA maps (Blue Marble, Black Marble, LRO) in custom shaders, the person is NASA's astronaut model (GLTFLoader), and the Sun is a granulation shader with limb darkening |
| **Crystal Lattices** | `InstancedMesh`, one draw call per species, for up to hundreds of atoms |
| **Platonic Solids** | A small exact convex hull, so V, E, F and the dual are computed rather than typed in |
| **Surfaces** | Gaussian curvature from finite-difference first and second fundamental forms |
| **Fourier Series** | Canvas 2D: a discrete Fourier transform of the drawn path, chained as spinning circles; the Web Audio API plays the harmonics |
| **The 30 newer modules** | One small toolbox, `assets/workshop.js`, for materials, arrows, labels, tabs, dragging and drawing thousands of equal objects at once. The physics of each page is in the page itself |
| **The 15 big scenes** | `assets/cinema.js` adds what films use: glow around bright light, a sky from noon to night, water that mirrors it, smoke, sparks, flames and sound made from noise. The physics of each page is in the page itself |
| **Missions** | `assets/missions.js` lists the tasks, and `assets/play.js` checks them against the controls and the facts card. `.github/scripts/try_missions.js` plays them all in a real browser |
| **The heart** | Its shape is a formula: soft blobs and tubes melted together, turned into a surface when the page opens, once whole and once cut open |
| **Number Art** | Canvas 2D with digits computed by BigInt (Machin's formula for π, the factorial series for e, Newton's method for square roots) |
| **Themes** | CSS custom properties, set before first paint and kept in `localStorage` |

There is **no build step, no framework and no bundler**: every page is plain HTML, CSS and JavaScript you can read with *View source*.

## Scientific accuracy and sources

Correct information is the core promise of this project. Each module's article lists its sources, says what is simplified, and marks rounded or predicted values. The content is reviewed by the maintainers, with Arbin verifying the information.

| Module | Main sources |
|---|---|
| Electric Fields | Griffiths, *Introduction to Electrodynamics*; *The Feynman Lectures on Physics*, Vol. II |
| Light and Rainbows | Newton (1704); Descartes (1637); Walker (1976); Daimon and Masumura (2007) |
| Chemical Reactions | *Atkins' Physical Chemistry*; Arrhenius (1889); IUPAC Gold Book |
| Probability | Galton (1889); Pascal (1665); Feller (1968) |
| Calculus | Spivak, *Calculus*; Strang and Herman, OpenStax |
| Black Hole | Misner, Thorne and Wheeler, *Gravitation*; Luminet (1979); Shakura and Sunyaev (1973); Event Horizon Telescope (2019, 2022) |
| Aurora | Walt, *Introduction to Geomagnetically Trapped Radiation*; NOAA SWPC; IGRF-14 |
| Double Pendulum | Shinbrot et al. (1992); Strogatz, *Nonlinear Dynamics and Chaos* |
| Atomic Orbitals | Griffiths and Schroeter, *Introduction to Quantum Mechanics*; CODATA 2022 |
| DNA | Watson and Crick (1953); Arnott and Hukins (1972); Wang (1979); NCBI RefSeq |
| States of Matter | Rahman (1964); Frenkel and Smit, *Understanding Molecular Simulation*; NIST Chemistry WebBook |
| Fractals | Mandelbrot (1982); Douady and Hubbard (1984–85); Devaney (1999) |
| The Fourth Dimension | Coxeter, *Regular Polytopes*; Schläfli; Abbott, *Flatland* |
| Solar System | E. M. Standish, *Keplerian Elements for Approximate Positions of the Major Planets*, NASA JPL; NASA *Planetary Fact Sheet* |
| Wave Interference | *The Feynman Lectures on Physics*, Vol. I ch. 29; Halliday, Resnick and Walker, *Fundamentals of Physics* |
| Scale of the Universe | CODATA 2022; NASA fact sheets; IAU 2012 and 2015 resolutions; ZEUS (2016); Angeli and Marinova (2013); Gaia DR3; Tully et al. (2014); Davis and Lineweaver (2004); Planck 2018 |
| Elementum 3D | IUPAC standard atomic weights; *CRC Handbook of Chemistry and Physics* through the open [mendeleev](https://github.com/lmmentel/mendeleev) data set; Pyykkö and Atsumi (2009) atom sizes; Emsley, *Nature's Building Blocks*; Asplund et al. (2009) for the Sun |
| Molecular Shapes | NIST CCCBDB; *CRC Handbook of Chemistry and Physics*; Gillespie and Nyholm (1957); Bondi (1964) |
| Crystal Lattices | Kittel, *Introduction to Solid State Physics*; Shannon (1976) ionic radii; Hales (2005) |
| Platonic Solids | Euclid, *Elements* Book XIII; Coxeter, *Regular Polytopes* |
| Surfaces | do Carmo, *Differential Geometry of Curves and Surfaces*; Gauss (1827) |
| Fourier Series | Fourier (1822); Wilbraham (1848); Gibbs (1898, 1899); Hewitt and Hewitt (1979) |
| Projectiles | Galileo (1638); Halliday, Resnick and Walker; NASA fact sheets; Linthorne (2001) |
| Collisions | Halliday, Resnick and Walker; Herrmann and Schmälzle (1981); Hutzler et al. (2004) |
| Pendulum Waves | Flaten and Parendo (2001); Berg (1991); Harvard Lecture Demonstrations |
| Gyroscope | Goldstein, Poole and Safko; *The Feynman Lectures*, Vol. I ch. 20; NASA |
| Floating and Sinking | Archimedes (250 BCE); Halliday, Resnick and Walker; *CRC Handbook*; NSIDC |
| Doppler Effect | Halliday, Resnick and Walker; Doppler (1842); NASA |
| Lenses | Hecht, *Optics*; Atchison and Smith (2000); Duane (1912) |
| Electric Motor | Faraday (1832); Halliday, Resnick and Walker; Hughes and Drury (2019) |
| Special Relativity | Einstein (1905); Taylor and Wheeler, *Spacetime Physics*; Hafele and Keating (1972); Gaia DR3 |
| Seasons and the Moon | U.S. Naval Observatory; Meeus, *Astronomical Algorithms*; NASA |
| Chemical Bonds | Pauling (1960); Lewis (1916); Atkins and Jones; NIST WebBook |
| Acids and Bases | Atkins and Jones; *CRC Handbook*; Sørensen (1909); Royal Society of Chemistry |
| Battery | *CRC Handbook*; Atkins and Jones; Daniell (1836) |
| Dissolving | *CRC Handbook*; Atkins and Jones; Liu, Laio and Michaelides (2011) |
| Gas Laws | Atkins and Jones; Boyle (1662); Halliday, Resnick and Walker |
| Water and Ice | Bernal and Fowler (1933); Petrenko and Whitworth; Kell (1975) |
| The Faces of Carbon | Kroto et al. (1985); Novoselov et al. (2004); Iijima (1991); Saito et al. (1998) |
| Plastics and Rubber | Flory (1953); Rubinstein and Colby (2003); Staudinger (1920) |
| Soap | Tanford (1980); Boys (1911); Hecht, *Optics*; Wyman et al. (2013) |
| Radioactivity | Krane (1988); IAEA; Libby (1952); Rutherford and Soddy (1902) |
| Pythagoras | Euclid, *Elements* I.47; Loomis (1940); Robson (2002) |
| Sine and Cosine | Gelfand and Saul (2001); Maor (1998); OpenStax |
| Vectors | Strang and Herman, OpenStax; Crowe (1967) |
| Matrices | Strang (2023); 3Blue1Brown; Brin and Page (1998) |
| Conic Sections | Apollonius; Hilbert and Cohn-Vossen (1952); Kepler (1609) |
| The Golden Angle | Vogel (1979); Douady and Couder (1992); Swinton et al. (2016) |
| Prime Numbers | Euclid; Stein, Ulam and Wells (1964); Hardy and Wright (2008) |
| Strange Attractors | Lorenz (1963); Rössler (1976); Sprott (2010); Gleick (1987) |
| Game of Life | Gardner (1970); Berlekamp, Conway and Guy (1982); Johnston and Greene (2022) |
| Pi | Archimedes; Beckmann (1971); Berggren et al. (2004); Metropolis and Ulam (1949) |
| Rocket Launch | Tsiolkovsky (1903); Sutton and Biblarz; Curtis, *Orbital Mechanics*; NASA; SpaceX |
| Lightning | Rakov and Uman (2003); IEC 62305; National Weather Service; Dwyer and Uman (2014) |
| Tsunami | NOAA; UNESCO-IOC; Synolakis and Bernard (2006); Mori et al. (2011); LeVeque (2002) |
| Earthquakes | Dziewonski and Anderson (1981); Shearer; Chopra; Cornell et al. (1979); USGS; Ready.gov |
| Life of a Star | Carroll and Ostlie; Ekström et al. (2012); Pecaut and Mamajek (2013); Schröder and Smith (2008); NASA |
| Fire | Faraday (1861); National Candle Association; NASA; Drysdale (2011); U.S. Fire Administration |
| Fireworks | Conkling and Mocella (2019); Russell (2009); Kirchhoff and Bunsen (1860); NIST |
| The Greenhouse Effect | IPCC AR6; Myhre et al. (1998); NOAA; WMO; Pierrehumbert (2011); NIST WebBook |
| Snowflakes | Nakaya (1954); Libbrecht (2021); Reiter (2005) |
| Blood and Oxygen | Severinghaus (1979); West and Luks (2020); Grocott et al. (2009); Evans and Fung (1972); CDC |
| Mountains from Numbers | Perlin (1985, 2002); Mandelbrot (1967, 1982); Ebert et al. (2003) |
| Bird Flocks | Reynolds (1987); Ballerini et al. (2008); Vicsek et al. (1995); Couzin and Krause (2003) |
| Epidemics | Kermack and McKendrick (1927); Anderson and May (1991); Biggerstaff et al. (2014); Guerra et al. (2017); WHO |
| Finding the Way | Dijkstra (1959); Hart, Nilsson and Raphael (1968); Cormen et al. (2022); Bast et al. (2016) |
| The Power of Doubling | Ibn Khallikan (1256); FAO; J. Bernoulli (1690); Bartlett (1978) |
| The Cell | Alberts et al. (2022); Sender, Fuchs and Milo (2016); Milo and Phillips (2015); Sagan (1967); Hooke (1665) |
| The Heart | Hall and Hall (2020); European Resuscitation Council; American Heart Association; Harvey (1628) |
| Nerve Cells | Hodgkin and Huxley (1952); Kandel et al. (2021); Azevedo et al. (2009); Hursh (1939) |
| Evolution | Darwin (1859); Cook et al. (2012); Futuyma and Kirkpatrick (2022); UC Museum of Paleontology |
| The Leaf | Taiz et al. (2022); Farquhar, von Caemmerer and Berry (1980); Field et al. (1998); van Helmont (1648) |
| Number Art | Vogel (1979); Lorenz (1963); Stein, Ulam and Wells (1964); Lagarias (2010); Graham et al. (2003); Penrose (1974) |

Found an error? Please [open an issue](https://github.com/RuHRabin/Science/issues) and include a reputable source (IUPAC, NIST, NASA, a textbook or a peer-reviewed paper).

## FAQ

**What is the Science project?**
A free, open-source collection of interactive 3D simulations for physics, chemistry, biology and mathematics. Each one runs in a web browser and comes with a short article that explains the science and cites its sources.

**Is it free?**
Yes. It is free to use, with no account, ads or tracking, and the source code is MIT-licensed.

**What can I explore right now?**
Ninety modules. Physics: volcanoes, a roller coaster, wings, the quantum double slit, a rocket launch, lightning, tsunamis, earthquakes, the life of a star, throws, collisions, pendulums, gyroscopes, floating, sound, the Doppler effect, electric circuits, lenses, motors, relativity, the seasons, a black hole, light and rainbows, the Solar System, electric fields, the aurora, a double pendulum, a ripple tank and the scale of the universe. Chemistry: fire, fireworks, the greenhouse effect, snowflakes, bonds, acids, batteries, electrolysis, distillation, solutions, gases, ice, carbon, plastics, soap, radioactivity, atomic orbitals, the periodic table (Elementum 3D), molecular shapes, chemical reactions, DNA, states of matter and crystal lattices. Biology: the heart, cells, cell division, the immune system, the eye, heredity, nerve cells, evolution, foxes and rabbits, leaves, DNA and blood. Mathematics: landscapes, bird flocks, epidemics, shortest paths, sorting, neural networks, secret codes, tilings, world maps, doubling, Pythagoras, sine and cosine, vectors, matrices, conic sections, the golden angle, primes, chaos, the Game of Life, pi, fractals, probability, calculus, the fourth dimension, the Platonic solids, surfaces and Fourier series. There is also a Number Art gallery of nine generative artworks, a page with classroom activities and a glossary.

**Do I need to install anything?**
No. Open [ruhrbin.site/Science](https://ruhrbin.site/Science/) in any modern browser with WebGL.

**Does it work without internet?**
Yes. Pages you have opened once keep working offline, and *Save everything* on the home page stores the whole site on your device.

**Does it work on phones and tablets?**
Yes. All modules support touch: drag to rotate, pinch to zoom, tap to select.

**Are the simulations scientifically accurate?**
They use real data (NASA JPL orbital elements, NIST molecular geometries, measured lattice constants) and cite their sources. Each article names its simplifications. For example, planet sizes are exaggerated so they are visible, and the Bohr model in Elementum 3D shows electron shells. The quantum picture is in Atomic Orbitals.

**Can I use it in my classroom or embed it on my website?**
Yes. You can project it, link to it or embed it with an `<iframe>` (see [For teachers and students](#for-teachers-and-students)). The MIT License also lets you copy and adapt it, as long as you keep the copyright notice.

**Which technologies does it use?**
HTML, CSS and plain JavaScript, with three.js (WebGL) for the 3D modules and Canvas 2D for the Fourier Series and the Number Art. There is no framework and no build step.

**Why is the 3D periodic table called Elementum 3D?**
*Elementum* is Latin for "element". Elementum 3D is the project's interactive 3D periodic table, with a realistic sample of each of the 118 elements.

**How can I contribute?**
Report a bug, correct a fact, suggest a topic, or build a new module from the starter template. See [CONTRIBUTING.md](CONTRIBUTING.md).

## Repository structure

```text
Science/
├── index.html                  # Home page: all modules, search, learning paths, live artwork
├── 404.html                    # "Page not found" page
├── llms.txt                    # Plain-text project summary for AI assistants and search
├── sw.js, offline.json         # Offline support and the list of files it can save
├── manifest.webmanifest        # Lets the site be installed like an app
├── sitemap.xml                 # Every public page and its share image, for search engines
├── CITATION.cff                # Citation metadata ("Cite this repository" on GitHub)
├── assets/
│   ├── favicon.ico, favicon.webp
│   ├── ui.css                  # The colour themes, theme menu, search window and "Up next" cards (every page)
│   ├── looks.css               # The look of every lesson: typeface, colours, title card, article layout
│   ├── type.css                # All typefaces. A browser only loads the ones a page uses
│   ├── home/, letters.js       # The home page and the seven objects that spell its name
│   ├── module.css              # Layout of module pages: stage, panels, story, quiz, article
│   ├── theme.js                # Theme menu
│   ├── catalog.js              # List of all modules and the learning paths
│   ├── learn.js                # Guided story, quiz, toolbar and "Up next" on module pages
│   ├── site.js                 # Search window and offline support, on every page
│   ├── glossary.js             # Scientific words in plain language
│   ├── activities.js           # Classroom activities
│   ├── vendor/, fonts/         # three.js r128 (MIT) and the typefaces (SIL OFL or Apache 2.0), with their licences
│   ├── progress.js             # Marks visited modules on the home and subject pages
│   ├── cover/                  # Pictures for the cards (-s) and the opening screens
│   ├── embed.js                # The Embed button on module pages
│   ├── cinema.js               # Film effects: glow, sky, water, smoke, sparks, flames
│   ├── sound.js                # All sounds, made on the device, with care for phones
│   ├── play.js                 # Missions, stars, "What if" buttons, simple panels, cinema mode
│   ├── missions.js             # The missions of every module
│   ├── workshop.js             # Toolbox of the newer modules: materials, arrows, labels, tabs, dragging
│   ├── real.js                 # The photographed look: shadows, wear, glass, mirrors, camera, scans
│   ├── comfort.js              # Sliders, folding facts, module switcher, first hint
│   ├── scene-kit.js            # Shared 3D look: lighting, reflections, backdrop, trails, sky
│   ├── number-art.js           # Generative art engine (home page and Art/)
│   ├── light/                  # 360° photographs of light for the 3D modules (see CREDITS.md)
│   ├── surface/                # Photographed materials: wood, stone, moss, brick and more (see CREDITS.md)
│   ├── props/                  # 3D scans of lab glass, tools, plants and pictures of trees (see CREDITS.md)
│   ├── solar/                  # Planet maps, clouds, stars and the Milky Way for the Solar System (see CREDITS.md)
│   ├── scale/                  # NASA Earth and Moon maps and the NASA astronaut for Scale of the Universe (see CREDITS.md)
│   ├── preview/                # README preview images (.webp)
│   └── og/                     # Link-sharing images (1200×630 .jpg) and the GitHub social preview (.png)
├── templates/
│   └── module-template.html    # Starter file for a new 3D module
├── Physics/                    # black-hole/, rainbow/, electric-fields/, aurora/, double-pendulum/, solar-system/, wave-interference/, scale-of-universe/, projectiles/, collisions/, pendulum-waves/, gyroscope/, floating/, doppler/, lenses/, electric-motor/, relativity/, seasons/, rocket/, lightning/, tsunami/, earthquakes/, star-life/, circuits/, sound/, volcano/, roller-coaster/, flight/, double-slit/
├── Chemistry/                  # atomic-orbitals/, reactions/, states-of-matter/, periodic-table/ (Elementum 3D), molecules/, crystal-lattices/, bonding/, acids-bases/, battery/, dissolving/, gas-laws/, water-ice/, carbon/, polymers/, soap/, radioactivity/, fire/, fireworks/, greenhouse/, snowflakes/, electrolysis/, distillation/
├── Biology/                    # cell/, heart/, neuron/, evolution/, leaf/, dna/, blood-oxygen/, cell-division/, immune-system/, foxes-rabbits/, eye/, heredity/
├── Math/                       # fractals/, probability/, calculus/, fourth-dimension/, platonic-solids/, parametric-surfaces/, fourier-series/, pythagoras/, trigonometry/, vectors/, matrices/, conic-sections/, golden-spiral/, primes/, strange-attractors/, game-of-life/, pi/, landscapes/, flocking/, epidemic/, shortest-path/, exponential-growth/, map-projections/, sorting/, secret-codes/, neural-network/, tilings/
├── Art/                        # Number Art gallery
├── Teach/                      # Classroom activities
├── Glossary/                   # Glossary
├── CONTRIBUTING.md
├── CODE_OF_CONDUCT.md
└── LICENSE
```

Each subject folder has an `index.html` that lists its modules, a style sheet and a script of its own for the way they are shown, and a `README.md`. Every module is a single `index.html` in its own lowercase, hyphenated folder; the only shared code is in `assets/`.

## Roadmap

- [x] Elementum 3D, the interactive periodic table
- [x] Physics, Chemistry, Biology and Math sections with two or more modules each
- [x] An article with sources and simplifications for every module
- [x] Colour themes and the Number Art gallery
- [x] A design of its own for every page and every lesson
- [x] Mobile-friendly controls and reduced-motion support
- [x] Sitemap, link-sharing images for every page and a GitHub social preview
- [x] Guided stories, quizzes and learning paths
- [x] Atomic orbitals, DNA, the pendulum and chaos, fractals, Earth's magnetic field
- [x] Offline mode with bundled libraries, search, glossary and classroom activities
- [ ] Translations of the articles
- [x] Electric circuits, sound, acids and bases, evolution
- [x] Volcanoes, the eye, cryptography, neural networks
- [ ] More modules: the water cycle, the ear, muscles, metals and alloys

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

Thank you to everyone who reports issues, corrects data and adds modules. Contributors are welcome to add themselves here in their pull request. 3D rendering by [three.js](https://threejs.org/) (MIT). Typeface: Spectral by Production Type (SIL Open Font License).

## Licence

Released under the **[MIT License](LICENSE)**: free to use, copy, modify and share, including in classrooms and commercial projects, as long as the copyright notice is kept.

## How to cite

GitHub shows a **"Cite this repository"** button, generated from [`CITATION.cff`](CITATION.cff). Or use:

```text
Rabin, R. U. H. (2026). Science: Interactive 3D Simulations for Physics, Chemistry, Biology and Math [Computer software].
https://github.com/RuHRabin/Science
```

---

<div align="center">

**If this project helped you learn or teach, consider giving it a ⭐ so others can find it.**

**New modules and number art are posted first on X: [follow @RuHRabin](https://x.com/RuHRabin).**

<sub>Keywords: interactive 3D science simulations · electric field lines · rainbow · prism · chemical equilibrium · activation energy · Galton board · binomial distribution · calculus visualization · offline science app · black hole simulation · aurora · double pendulum · chaos theory · atomic orbitals · DNA double helix · molecular dynamics · Mandelbrot set · tesseract · physics simulation · chemistry visualization · math visualization · 3D periodic table · Bohr model · VSEPR molecular geometry · crystal lattice unit cell · Kepler orbits solar system · wave interference ripple tank · scale of the universe · powers of ten · Planck length · Platonic solids · Möbius strip · Klein bottle · Gaussian curvature · generative art · digits of pi · golden ratio · Lorenz attractor · Ulam spiral · Collatz · three.js · WebGL · STEM education · free teaching resources</sub>

</div>
