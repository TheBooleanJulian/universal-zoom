# Universal Zoom

One continuous zoom from the observable universe to a single atom, in the browser. Fall past galaxies, the Milky Way and the Sun to a forest in Singapore, then choose a way in: a leaf, a phone, a hand or a puddle.

Inspired by Cary Huang's [The Scale of the Universe 2](https://htwins.net/scale2/). Live at https://universal-zoom.thebooleanjulian.dev

## Screenshots

![The forest seen from above, with a panel asking Where next: a leaf, a phone, a hand or a puddle](docs/screenshots/where-next.jpg)

![Nine frames: surveyed galaxies, the Milky Way, Earth, a phone, transistors, a human cell, DNA on its spool, pond life and water molecules](docs/screenshots/frames.jpg)

## Screenshots

![Things about ten metres across: a giraffe, a person, a guitar and an FM radio wave](docs/screenshots/universe.png)

![Inside a chip: a processor die about one centimetre wide](docs/screenshots/inside-a-chip.png)

## Use

Open `index.html` in a browser with WebGL 2. No install, no build step, no libraries. It works offline apart from the brand fonts.

| Action | How |
|---|---|
| Zoom | Scroll, pinch, drag up or down, drag the slider, or up / down arrows |
| Autoplay | Play button or Space. It stops above the forest to ask where to go |
| Change the way in | The four buttons, at any time. From deep inside it flies back up first |

| Way in | Ends at |
|---|---|
| A leaf | A magnesium atom in chlorophyll |
| A phone | A silicon atom in a transistor |
| A hand | A phosphorus atom in the DNA of a skin cell |
| A puddle | One water molecule |

**Links for lessons:** `#phone/1e-7` opens a way in (`leaf`, `phone`, `cell` or `water`) at a camera distance in metres. Add `?scale=0.5` before the `#` to force a lower resolution.

**Traditional view:** `traditional.html` is the first version, a flat map of objects at true relative size from the Planck length to the observable universe, with search and side-by-side comparison. Links such as `index.html#rbc` still open it at that object.

## What is measured and what is modelled

- Measured: 15,462 star positions, 43,395 galaxy positions, satellite pictures of Earth, and the atom positions in the leaf protein (PDB 1RWT) and the DNA spool (PDB 1KX5). Silicon atoms sit on silicon's real crystal spacing. Sources and licences are in `credits.html`.
- The Milky Way from above is an artist's picture based on survey data. Galaxies beyond the survey are computed.
- Everything else (trees, person, skin, cells, chip, pond life, liquid water) is a 3D model built from typical published sizes, simplified to stay readable. Colours below the wavelength of light are invented.

## Accuracy of the traditional view

- Objects are drawn at true relative size. A size is the longest dimension unless the note says otherwise.
- The details panel says how each size is known: measured, typical, upper limit, wavelength, theory or debated.
- 67 objects use real images, scaled so the object itself is true to size. A few are computer models or an artist's impression, and the details panel says which. Everything else is a labelled illustration. Colours of atoms, quarks and nuclei are conventions.
- Sizes come from general reference knowledge and have not been checked line by line against sources. Check a figure before relying on it in an exam answer.

## Change it

| File | Holds |
|---|---|
| `index.html` | The engine: camera, controls, Earth, forest and leaf |
| `space.js`, `ground.js` | Universe to Earth; the clearing with the person, phone and puddle |
| `phone.js`, `cell.js`, `water.js` | One way in each: captions, camera path and layers |
| `space-data.js`, `earth-data.js`, `dna-data.js` | Measured data and satellite pictures |

The traditional view is `traditional.html`. Its `core` script holds the data and maths, the next script holds the art and the app. To add an object, add a row to `RAW` with an id, name, size in metres, kind, note and draw function. Placement is automatic.

To give an object a photo, save it as `img/<id>.webp` with the object centred and add its size and credit to `photos.js`. Use only images whose licence allows reuse and editing.

Test with `node --test` (Node 20 or later, no packages).

## Picture and data licences

The star data in `space-data.js` is an edited part of the HYG database and stays under CC BY-SA 4.0.

Every image in `img/` belongs to the owner named in [`photos.js`](photos.js), shown on the credits page (`credits.html`), and keeps its own licence: public domain, CC0, CC BY, CC BY-SA, or free to use with credit. Edited versions of CC BY-SA images stay under that licence.

## Deploy

Static files on Cloudflare Workers: `npx wrangler deploy`. `.assetsignore` lists what is not published.
