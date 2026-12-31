# Assets for the Solar System

| File | What it is | Source | Licence |
|---|---|---|---|
| `mercury.webp` | Colour map, 2048 x 1024 | MESSENGER MDIS global colour mosaic (665 m), gaps filled from the 250 m mosaic; NASA/JHUAPL/Carnegie, via [USGS Astrogeology](https://astrogeology.usgs.gov) | Public domain (NASA/USGS) |
| `mercury-relief.webp` | Heights, -5,400 to 4,500 m | USGS MESSENGER global DEM (665 m, v2) | Public domain (NASA/USGS) |
| `mars.webp` | Colour map, 2048 x 1024 | Viking MDIM 2.1 with NASA Ames colour, via USGS Astrogeology | Public domain (NASA/USGS) |
| `mars-relief.webp` | Heights, -8,200 to 21,300 m | Mars Global Surveyor MOLA, via USGS Astrogeology | Public domain (NASA/USGS) |
| `jupiter.webp` | Colour map, 4096 x 2048 | [Solar System Scope](https://www.solarsystemscope.com/textures/) (INOVE), based on NASA data | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| `earth.webp` | Earth by day, 4096 x 2048 | Land: Solar System Scope, CC BY 4.0. Sea: NASA Blue Marble: Next Generation (see `assets/scale`) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| `earth-clouds.webp` | Clouds, 4096 x 2048 | [Solar System Scope](https://www.solarsystemscope.com/textures/) (INOVE), based on NASA data | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| `saturn.webp` | Colour map, 2048 x 1024 | [Solar System Scope](https://www.solarsystemscope.com/textures/) (INOVE), based on NASA data | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| `saturn-rings.webp` | Colour and opacity of the rings, from 69,787 to 140,907 km | [Solar System Scope](https://www.solarsystemscope.com/textures/) (INOVE), based on NASA data | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| `venus.webp` | Colour map, 1024 x 512 | Oleg Pluton (Helleformer), distributed with [Stellarium](https://stellarium.org) 23.4 | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| `stars.bin` | 5,044 stars to magnitude 6: position, magnitude, colour index | XHIP (Anderson & Francis 2012), via [d3-celestial](https://github.com/ofrohn/d3-celestial) | BSD 3-Clause (d3-celestial, © Olaf Frohn) |
| `milky-way.webp` | Milky Way brightness without its stars, ecliptic coordinates, longitude 0 in the middle | Solar System Scope star map, CC BY 4.0, and for the faint outer glow the Milky Way Outline Catalogue (J. R. Vieira), via d3-celestial | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) and BSD 3-Clause (d3-celestial, © Olaf Frohn) |

## What was changed

All maps were resized, re-projected to run from 180° W to 180° E, smoothed near the poles and compressed.

- **Mercury:** the source is a contrast-enhanced colour map; saturation was cut to about a fifth.
- **Mars:** colours were shifted from the pink and blue of the source toward butterscotch, and bright frost was toned down.
- **Venus:** contrast was cut strongly, because in visible light Venus is almost featureless.
- **Jupiter:** colours were calmed and matched to the Cassini mosaic used before.
- **Earth:** the land was made less green; the sea comes from the NASA map.
- **Saturn's rings:** one line of the picture is used. Its distances were found from the outer edge of the B ring and the Encke Gap; the other edges then fit to about 150 km.
- **Milky Way:** the stars were removed, the glow was turned from galactic to ecliptic coordinates and smoothed. The turn was checked with 150 bright stars of the catalogue.

NASA, USGS and Solar System Scope do not endorse this project.

## d3-celestial licence (BSD 3-Clause)

```text
Copyright (c) 2015, Olaf Frohn
All rights reserved.

Redistribution and use in source and binary forms, with or without modification, are permitted provided that the following conditions are met:

1. Redistributions of source code must retain the above copyright notice, this list of conditions and the following disclaimer.

2. Redistributions in binary form must reproduce the above copyright notice, this list of conditions and the following disclaimer in the documentation and/or other materials provided with the distribution.

3. Neither the name of the copyright holder nor the names of its contributors may be used to endorse or promote products derived from this software without specific prior written permission.

THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS" AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT HOLDER OR CONTRIBUTORS BE LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY, OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE OF THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.
```
