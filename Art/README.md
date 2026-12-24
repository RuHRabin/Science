# Number Art

Generative artworks drawn entirely by mathematics. Each one is a rule plus a constant, and every control changes a number in the rule. Colours follow the site's theme picker, and every piece can be saved as a PNG.

| Artwork | The number behind it |
|---|---|
| Golden Sunflower | The golden angle, 360° / φ² ≈ 137.508° (Vogel's phyllotaxis model) |
| Threads of a Constant | The first digits of π, e, φ or √2, with each digit joined to the next |
| The Butterfly | The Lorenz system with σ = 10, ρ = 28, β = 8/3, and two starting points 10⁻ⁿ apart |
| A Walk Through π | A walk with one step per digit, in the direction digit × 36° |
| Collatz Coral | Collatz sequences grown back from 1, bending one way for each even step and the other way for each odd step |
| Harmonograph | Two fading pendulums whose frequencies form a musical ratio |
| Ulam's Prime Spiral | The primes in a square spiral, with twin primes highlighted |
| Apollonian Gasket | Descartes' circle theorem: four touching circles with whole-number curvatures make a packing where every curvature is whole |
| Penrose Tiling | Two rhombs cut again and again in the golden ratio; thick to thin tiles tend to φ |

The drawing code is in [`assets/number-art.js`](../assets/number-art.js). Digits are computed in the browser with exact BigInt arithmetic: Machin's formula for π, the factorial series for e and Newton's method for square roots.
