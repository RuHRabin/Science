# Assets for the Solar System

| File | What it is | Source | Licence |
|---|---|---|---|
| `mercury.webp` | Colour map, 2048 x 1024 | MESSENGER MDIS global colour mosaic (665 m), gaps filled from the 250 m mosaic; NASA/JHUAPL/Carnegie, via [USGS Astrogeology](https://astrogeology.usgs.gov) | Public domain (NASA/USGS) |
| `mercury-relief.webp` | Heights, -5,400 to 4,500 m | USGS MESSENGER global DEM (665 m, v2) | Public domain (NASA/USGS) |
| `mars.webp` | Colour map, 2048 x 1024 | Viking MDIM 2.1 with NASA Ames colour, via USGS Astrogeology | Public domain (NASA/USGS) |
| `mars-relief.webp` | Heights, -8,200 to 21,300 m | Mars Global Surveyor MOLA, via USGS Astrogeology | Public domain (NASA/USGS) |
| `jupiter.webp` | Colour map, 2048 x 1024 | Cassini global map, NASA/JPL/Space Science Institute, via USGS Astrogeology | Public domain (NASA) |
| `earth-clouds.webp` | Cloud cover at 12:00 UTC, 22 September 2025 | [NOAA GMGSI](https://registry.opendata.aws/noaa-gmgsi/) longwave infrared mosaic | Public domain (NOAA) |
| `saturn.webp`, `venus.webp` | Colour maps, 1024 x 512 | Oleg Pluton (Helleformer), distributed with [Stellarium](https://stellarium.org) 23.4 | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| `stars.bin` | 5,044 stars to magnitude 6: position, magnitude, colour index | XHIP (Anderson & Francis 2012), via [d3-celestial](https://github.com/ofrohn/d3-celestial) | BSD 3-Clause (d3-celestial, © Olaf Frohn) |
| `milky-way.webp` | Milky Way brightness, ecliptic coordinates | Milky Way Outline Catalogue (J. R. Vieira), via d3-celestial | BSD 3-Clause (d3-celestial, © Olaf Frohn) |

## What was changed

All maps were resized, re-projected to run from 180° W to 180° E, smoothed near the poles and compressed.

- **Mercury:** the source is a contrast-enhanced colour map; saturation was cut to about a fifth.
- **Mars:** colours were shifted from the pink and blue of the source toward butterscotch, and bright frost was toned down.
- **Venus:** contrast was cut strongly, because in visible light Venus is almost featureless.
- **Clouds:** cloud cover was estimated by comparing each pixel with the warmer surroundings. The satellites do not see beyond about 72° latitude; that part is filled in.
- **Milky Way:** five brightness steps were blurred into a smooth glow.

NASA, USGS and NOAA do not endorse this project.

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
