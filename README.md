# Strange Cosmos

An interactive toy for exploring mathematical phenomena as 3D point clouds, from strange attractors to prime number spirals.

**▶ Try it live: [strange-cosmos.vercel.app](https://strange-cosmos.vercel.app/)**

Built with [Three.js](https://threejs.org), [lil-gui](https://lil-gui.georgealways.com) and [Vite](https://vite.dev) + TypeScript. Deployed on [Vercel](https://vercel.com).

![Strange Cosmos showing the Sprott attractor as a glowing purple point cloud, with the control panel open](docs/screenshot-sprott-attractor.jpg)

## How to use it

- **Browse:** open the *Gallery* (or press `G`) to see everything at a glance, or use the `←` / `→` buttons or arrow keys to step through one at a time.
- **Pick** a category, then a visualization, from the panel in the top right.
- **Tweak** the parameters and watch the shape change as you drag. Some sliders (like an attractor's *points*) stop short of their limit to keep things fast; type a bigger number into the box to go further.
- **Animate:** visualizations marked ▶ below animate on their own. Switch off *▶ animate* to set their parameters by hand.
- **Explore:** drag to orbit, scroll to zoom, right-drag to pan.
- **Share:** use *copy share link* to send someone the current visualization and its parameters. Camera angle and appearance settings aren't included, and animated visualizations start playing when the link is opened.
- **Capture:** *save PNG* downloads the current view, without the controls or text. For your own screenshots or screen recordings, press `H` to hide or show the controls.

## Visualizations

| Category | Visualizations | Color shows |
|---|---|---|
| Strange Attractors | Lorenz, Aizawa, Thomas, Halvorsen, Rössler, Chen, Dadras, Four-Wing, Rabinovich–Fabrikant, Sprott | speed along the trajectory |
| Prime Numbers | Sacks Spiral, Ulam Spiral, Spherical Primes, Gaussian Primes, Prime Gap Landscape | prime gap, norm or frequency |
| Higher Dimensions | Tesseract ▶, 4D Polytopes ▶, Hopf Fibration ▶ | position along the 4th axis, or latitude |
| Waves | Wave Interference ▶, Chladni Patterns, Lissajous Curve ▶ | surface height, vibration, position along curve |
| Quantum | Hydrogen Orbitals | sign of the wavefunction |
| Number Sequences | Collatz Tree, Phyllotaxis ▶ | steps from 1, seed age |
| Fractals | Chaos Game, Barnsley Fern | which sub-copy or rule |
| Surfaces & Knots | Torus Knot ▶, Klein Bottle, Boy's Surface, Möbius Strip | flow, position on the surface, height |

▶ animates on its own.

## Developing locally

Requires [Node.js](https://nodejs.org) 20.19+ or 22.12+.

```bash
npm install
npm run dev       # dev server at http://localhost:5173
npm run build     # type-check, then build for production into dist/
npm run preview   # serve the production build locally
```

## Project structure

```
src/
  main.ts                 app wiring: GUI, state, animation, boot
  core/
    types.ts              the Visualization plugin contract
    stage.ts              renderer, camera, orbit controls, render loop
    pointCloudView.ts     glowing point shader + normalization to a common size
    gallery.ts            full-screen thumbnail gallery
    gui.ts                builds lil-gui controls from a parameter schema
    urlState.ts           shareable #hash state
  math/
    ode.ts                RK4 integrator + robust normalization
    primes.ts             sieve of Eratosthenes, prime gaps
    random.ts             seeded random numbers (repeatable sampling)
  visualizations/
    index.ts              registry: categories → visualizations
    attractors/           defineAttractor() + one file per system
    primes/               sacks, ulam, spherical, gaussian, gapLandscape
    dimensions/           fourD.ts (shared 4D helpers), tesseract, polytopes, hopf
    waves/                interference, chladni, lissajous
    quantum/              hydrogen
    sequences/            collatz, phyllotaxis
    fractals/             chaosGame, fern
    surfaces/             torusKnot, klein, boy, mobius
```

## Adding a visualization

Create a file in the relevant category folder under `src/visualizations/` that exports a `Visualization`:

```ts
import { num, select, type Visualization } from '../../core/types'

export const myViz: Visualization = {
  id: 'my-viz',
  name: 'My Viz',
  description: 'Shown in the corner of the screen.',
  colorBy: 'density',        // labels the color controls: "low density" / "high density"
  colorLabels: ['sparse', 'dense'], // optional: replaces those labels when low/high reads oddly
  pointSize: 25,             // optional suggested size (default 25)
  opacity: 0.7,              // optional suggested opacity (default 0.7); lower it for very dense clouds
  params: {
    n: num(1000, 10, 10000, 10),                 // slider: value, min, max, step
    shape: select(['circle', 'square'], 0),       // dropdown (value = option index)
  },
  generate: ({ n }) => ({ positions: new Float32Array(/* xyz… */), scalars: /* optional 0–1 per point */ undefined }),
}
```

Then add it to a category in `src/visualizations/index.ts` (or add a new category there). Ids must be unique across all categories. The GUI, gallery, URL state and rendering are automatic.

For its gallery picture, add a 480×360 JPEG at `public/thumbnails/<id>.jpg`. Until then the gallery shows a blank tile with the name.

For an ODE-based attractor, use `defineAttractor()` and just write the equations.

For expensive parameters, add `sliderMax` (for example `{ ...num(100_000, 10_000, 1_000_000, 10_000), sliderMax: 300_000 }`). The slider then stops at `sliderMax` so it can't be dragged somewhere slow by accident, while typed values can still go up to `max`.

Keep phones and tablets in mind when picking defaults: drawing cost grows with *points × point size²*. Dense clouds should use small points.

By default every cloud is re-centered and scaled to fill the screen. Return `extent` from `generate()` to keep a fixed scale instead, for example so a shape doesn't resize while it rotates.

Visualizations built from random samples should use `seededRandom(seed)` from `src/math/random.ts` instead of `Math.random()`, so the same parameters always give the same picture and share links reproduce exactly.

To make a parameter animatable, add `animate: { speed, mode: 'wrap' | 'bounce' }` to it. Add `min` and `max` there to animate over only part of the slider's range, as Phyllotaxis does; while playing, values outside that range are pulled back into it. The ▶ animate toggle appears automatically; set `autoplay: true` on the visualization to start it switched on. Keep `generate()` fast for these (under ~10 ms), since it runs every frame while playing. Only animate parameters whose output changes *smoothly*: chaotic systems like attractors produce a completely different point cloud for every tiny change, which flickers.
