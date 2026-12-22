# Universal Zoom

Zoom through the scale of everything, from the Planck length to the observable universe: 62 powers of ten in one small web page. Inspired by Cary Huang's [The Scale of the Universe 2](https://htwins.net/scale2/); the code, drawings and text here are new, and the photos are free-licence images credited to their owners.

Live at https://universal-zoom.thebooleanjulian.dev

## Use

Open `index.html` in a browser. No install, no build step. It works offline apart from the brand fonts.

| Action | How |
|---|---|
| Zoom | Scroll, pinch, drag up or down, drag the ruler, or up / down arrows |
| Learn about an object | Select it, or press `/` to find it by name |
| Step to the next object | Left / right arrows |
| Autoplay | Space |
| Hide names (for quizzing a class) | `N` |
| Jump to either end | Home / End |

**Compare:** pick any second object in the details panel to see the ratio, and how big it would be if the first were scaled to its size.

**Inside a chip:** one continuous true-scale dive from a phone processor, through its wiring, into a nanosheet transistor, the silicon crystal, one silicon atom, its nucleus and a proton.

**Links for lessons:** every object has its own address, such as `index.html#rbc`. The chip dive is `index.html#inside-a-chip`.

**Earth to atom:** `leaf.html` is one continuous 3D zoom from the whole Earth, down to a forest in Singapore, into one rain tree leaf, and on to a magnesium atom in its chlorophyll. It is drawn live with WebGL 2 and no libraries.

![Six frames from one zoom: Earth, treetops, a leaf, leaf skin, membrane stacks and a chlorophyll molecule](docs/screenshots/earth-to-atom.jpg)

- `leaf-data.js` holds the real data: NASA and Sentinel-2 pictures, and measured atom positions from Protein Data Bank entry 1RWT. Sources and licences are in `credits.html`.
- The trees, leaf, cells and membranes are modelled on typical sizes, not scanned. Lipids and the neighbouring proteins are simplified, hydrogen atoms are left out, and colours below the wavelength of light are invented.
- `leaf.html#0.0004` starts at a camera distance in metres. Add `?scale=0.5` to force a lower resolution.

## Accuracy

- Objects are drawn at true relative size. A size is the longest dimension unless the note says otherwise.
- The details panel says how each size is known: measured, typical, upper limit, wavelength, theory or debated.
- 67 objects use real images, scaled so the object itself is true to size. A few are computer models or an artist's impression, and the details panel says which. Everything else is a labelled illustration. The chip floorplan and wiring pattern are invented; the transistor uses typical published dimensions for current nanosheet designs. Colours of atoms, quarks and nuclei are conventions.
- Sizes come from general reference knowledge and have not been checked line by line against sources. Check a figure before relying on it in an exam answer.

## Change it

The app is `index.html`. The `core` script holds the data and maths, the next script holds the art and the app. To add an object, add a row to `RAW` with an id, name, size in metres, kind, note and draw function. Placement is automatic.

To give an object a photo, save it as `img/<id>.webp` with the object centred and add its size and credit to `photos.js`. Use only images whose licence allows reuse and editing.

Test with `node --test` (Node 20 or later, no packages).

## Picture licences

Every image in `img/` belongs to the owner named in [`photos.js`](photos.js), shown on the credits page (`credits.html`), and keeps its own licence: public domain, CC0, CC BY, CC BY-SA, or free to use with credit. Edited versions of CC BY-SA images stay under that licence.

## Deploy

Static files on Cloudflare Workers: `npx wrangler deploy`. `.assetsignore` lists what is not published.
