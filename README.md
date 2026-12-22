# Universal Zoom

Zoom through the scale of everything, from the Planck length to the observable universe: 62 powers of ten in one HTML file. Inspired by Cary Huang's [The Scale of the Universe 2](https://htwins.net/scale2/); all code, art and text here are new.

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

## Accuracy

- Objects are drawn at true relative size. A size is the longest dimension unless the note says otherwise.
- The details panel says how each size is known: measured, typical, upper limit, wavelength, theory or debated.
- Pictures are illustrations. The chip floorplan and wiring pattern are invented; the transistor uses typical published dimensions for current nanosheet designs. Colours of atoms, quarks and nuclei are conventions.
- Sizes come from general reference knowledge and have not been checked line by line against sources. Check a figure before relying on it in an exam answer.

## Change it

Everything is in `index.html`. The `core` script holds the data and maths, the next script holds the art and the app. To add an object, add a row to `RAW` with an id, name, size in metres, kind, note and draw function. Placement is automatic.

Test with `node --test` (Node 20 or later, no packages).
