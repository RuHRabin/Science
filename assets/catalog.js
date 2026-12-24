/* Every module, in one list. Used by "Up next" on module pages and by the learning paths on the home page.
   Add a line here when you add a module (the pull request check looks for it).
   next: what to open afterwards, best match first. */
window.SCIENCE = {
  modules: {
    "Physics/solar-system": { title: "Solar System", line: "Real orbits, real maps, any date from 1800 to 2200.", next: ["Physics/black-hole", "Physics/scale-of-universe", "Physics/aurora"] },
    "Physics/black-hole": { title: "Black Hole", line: "Follow light as gravity bends it around the edge of no return.", next: ["Physics/solar-system", "Physics/scale-of-universe", "Math/fourth-dimension"] },
    "Physics/aurora": { title: "Aurora", line: "Trap a proton in Earth's magnetic field, then light up the sky.", next: ["Physics/solar-system", "Chemistry/atomic-orbitals", "Physics/wave-interference"] },
    "Physics/double-pendulum": { title: "Double Pendulum", line: "Forty-one identical starts, forty-one different futures.", next: ["Math/fractals", "Physics/wave-interference", "Chemistry/states-of-matter"] },
    "Physics/wave-interference": { title: "Wave Interference", line: "Two sources, one tank, and lines where the water stays still.", next: ["Math/fourier-series", "Chemistry/atomic-orbitals", "Physics/aurora"] },
    "Physics/scale-of-universe": { title: "The Scale of the Universe", line: "62 powers of ten, from the Planck length to everything.", next: ["Physics/solar-system", "Chemistry/atomic-orbitals", "Physics/black-hole"] },
    "Chemistry/periodic-table": { title: "Elementum 3D", line: "All 118 elements, with a quiz and rotating atoms.", next: ["Chemistry/atomic-orbitals", "Chemistry/molecules", "Chemistry/crystal-lattices"] },
    "Chemistry/atomic-orbitals": { title: "Atomic Orbitals", line: "Where the electron in a hydrogen atom is likely to be found.", next: ["Chemistry/periodic-table", "Chemistry/molecules", "Physics/wave-interference"] },
    "Chemistry/molecules": { title: "Molecular Shapes", line: "Why water is bent and carbon dioxide is straight.", next: ["Chemistry/dna", "Chemistry/crystal-lattices", "Chemistry/atomic-orbitals"] },
    "Chemistry/dna": { title: "DNA", line: "Type a sequence, unzip it and read it like a cell does.", next: ["Chemistry/molecules", "Physics/scale-of-universe", "Chemistry/states-of-matter"] },
    "Chemistry/states-of-matter": { title: "States of Matter", line: "Heat 343 argon atoms from crystal to liquid to gas.", next: ["Chemistry/crystal-lattices", "Chemistry/molecules", "Physics/double-pendulum"] },
    "Chemistry/crystal-lattices": { title: "Crystal Lattices", line: "Seven ways nature stacks atoms, from salt to diamond.", next: ["Chemistry/states-of-matter", "Math/platonic-solids", "Chemistry/molecules"] },
    "Math/fractals": { title: "Fractals", line: "Dive a quadrillion times deep into the edge of the Mandelbrot set.", next: ["Physics/double-pendulum", "Math/fourier-series", "Math/fourth-dimension"] },
    "Math/fourth-dimension": { title: "The Fourth Dimension", line: "Turn a tesseract and slice shapes that need four directions.", next: ["Math/platonic-solids", "Math/parametric-surfaces", "Physics/black-hole"] },
    "Math/platonic-solids": { title: "Platonic Solids", line: "Five perfect solids in glass, and why there is no sixth.", next: ["Math/fourth-dimension", "Chemistry/crystal-lattices", "Math/parametric-surfaces"] },
    "Math/parametric-surfaces": { title: "Surfaces", line: "From the torus to a bottle with no inside.", next: ["Math/fourth-dimension", "Math/platonic-solids", "Math/fractals"] },
    "Math/fourier-series": { title: "Fourier Series", line: "Draw anything, and watch spinning circles redraw it.", next: ["Physics/wave-interference", "Math/fractals", "Physics/double-pendulum"] }
  },
  paths: [
    { title: "From atoms to life", line: "How matter builds itself up, one level at a time.", stops: ["Chemistry/atomic-orbitals", "Chemistry/periodic-table", "Chemistry/molecules", "Chemistry/states-of-matter", "Chemistry/dna"] },
    { title: "Out into space", line: "Leave home, and keep going until light itself turns back.", stops: ["Physics/aurora", "Physics/solar-system", "Physics/scale-of-universe", "Physics/black-hole"] },
    { title: "Order and chaos", line: "Simple rules, repeated, and what they turn into.", stops: ["Physics/wave-interference", "Math/fourier-series", "Physics/double-pendulum", "Math/fractals"] },
    { title: "The shape of things", line: "From five solids to a direction you cannot point in.", stops: ["Math/platonic-solids", "Chemistry/crystal-lattices", "Math/parametric-surfaces", "Math/fourth-dimension"] }
  ]
};
