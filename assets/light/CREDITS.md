# Light for the 3D modules

360-degree photographs that record real brightness. `assets/scene-kit.js` uses them for lighting and reflections.

| File | What it is | Source | Licence |
|---|---|---|---|
| `warehouse.webp` | An empty warehouse with ceiling lamps | [Poly Haven](https://polyhaven.com), via [@pmndrs/assets](https://github.com/pmndrs/assets) 1.7.0 | CC0 1.0 |
| `sky.webp` | A partly cloudy sky | Poly Haven, via @pmndrs/assets 1.7.0 | CC0 1.0 |

Each was scaled in brightness, limited to 60 times mid-white, and stored as `log2(1 + 64 × light) / log2(1 + 64 × 60)` in an ordinary 512 x 256 image.
