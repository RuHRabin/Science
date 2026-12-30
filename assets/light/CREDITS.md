# Light for the 3D modules

360-degree photographs that record real brightness. `assets/scene-kit.js` uses them for lighting and reflections.

| File | What it is | Source | Licence |
|---|---|---|---|
| `warehouse.webp` | An empty warehouse with ceiling lamps | [Poly Haven](https://polyhaven.com), via [@pmndrs/assets](https://github.com/pmndrs/assets) 1.7.0 | CC0 1.0 |
| `sky.webp` | A partly cloudy sky | Poly Haven, via @pmndrs/assets 1.7.0 | CC0 1.0 |
| `shop.webp` | A machine shop with large windows, behind the physics experiments | [machine_shop_01](https://polyhaven.com/a/machine_shop_01), Poly Haven | CC0 1.0 |
| `lab.webp` | An old measuring laboratory, behind chemistry | [vintage_measuring_lab](https://polyhaven.com/a/vintage_measuring_lab), Poly Haven | CC0 1.0 |
| `atelier.webp` | An artist's workshop, behind mathematics | [artist_workshop](https://polyhaven.com/a/artist_workshop), Poly Haven | CC0 1.0 |
| `park.webp` | A meadow on a sunny day | [rooitou_park](https://polyhaven.com/a/rooitou_park), Poly Haven | CC0 1.0 |
| `wear.webp` | Fingerprints, hairline scratches and fine grain for all surfaces | Made for this project with a script | MIT |

Each was scaled in brightness, limited to 60 times mid-white, and stored as `log2(1 + 64 × light) / log2(1 + 64 × 60)` in an ordinary 512 x 256 image. The colours of the laboratory, the machine shop and the workshop were made a little calmer.
