# Strange Cosmos

An interactive toy for exploring mathematical phenomena as 3D point clouds, from strange attractors to prime number spirals.

**▶ Try it live: [strange-cosmos.vercel.app](https://strange-cosmos.vercel.app/)**

Built with [Three.js](https://threejs.org), [lil-gui](https://lil-gui.georgealways.com) and [Vite](https://vite.dev) + TypeScript. Deployed on [Vercel](https://vercel.com).

## How to use it

- **Pick** a category, then a visualization, from the panel in the top right.
- **Tweak** the parameters and watch the shape change as you drag.
- **Animate:** Tesseract and Wave Interference animate on their own. Switch off *▶ animate* to set their parameters by hand.
- **Explore:** drag to orbit, scroll to zoom, right-drag to pan.
- **Share:** the URL always holds the current visualization and parameters. Use *copy share link* to send someone exactly what you're seeing.
- **Capture:** *save PNG* downloads the current view. Press `H` to hide the panel first.

## Visualizations

| Category | Visualizations | Color shows |
|---|---|---|
| Strange Attractors | Lorenz, Aizawa, Thomas, Halvorsen | speed along the trajectory |
| Prime Numbers | Sacks Spiral, Ulam Spiral, Spherical Primes | gap to the next prime |
| Higher Dimensions | Tesseract | position along the 4th axis (w) |
| Waves | Wave Interference | surface height |

## Developing locally

```bash
npm install && npm run dev   # http://localhost:5173
```

## Project structure

```
src/
  main.ts                 app wiring: GUI, state, animation, boot
  core/
    types.ts              the Visualization plugin contract
    stage.ts              renderer, camera, orbit controls, render loop
    pointCloudView.ts     glowing point shader + normalization to a common size
    gui.ts                builds lil-gui controls from a parameter schema
    urlState.ts           shareable #hash state
  math/
    ode.ts                RK4 integrator + robust normalization
    primes.ts             sieve of Eratosthenes, prime gaps
  visualizations/
    index.ts              registry: categories → visualizations
    attractors/
      attractor.ts        defineAttractor(): turns ODE equations into a Visualization
      lorenz.ts aizawa.ts thomas.ts halvorsen.ts
    primes/
      sacks.ts ulam.ts spherical.ts
    dimensions/
      tesseract.ts
    waves/
      interference.ts
```

## Adding a visualization

Create a file in the relevant category folder under `src/visualizations/` that exports a `Visualization`:

```ts
export const myViz: Visualization = {
  id: 'my-viz',
  name: 'My Viz',
  description: 'Shown in the corner of the screen.',
  colorBy: 'density',        // labels the color controls
  pointSize: 20,             // optional suggested size
  params: { n: num(1000, 10, 10000, 10) },
  generate: ({ n }) => ({ positions: new Float32Array(/* xyz… */), scalars: /* optional 0–1 per point */ undefined }),
}
```

Then add it to a category in `src/visualizations/index.ts` (or add a new category there). Ids must be unique across all categories. The GUI, URL state and rendering are automatic.
For an ODE-based attractor, use `defineAttractor()` and just write the equations.

By default every cloud is re-centered and scaled to fill the screen. Return `extent` from `generate()` to keep a fixed scale instead, for example so a shape doesn't resize while it rotates.

To make a parameter animatable, add `animate: { speed, mode: 'wrap' | 'bounce' }` to it. The ▶ animate toggle appears automatically; set `autoplay: true` on the visualization to start it switched on. Keep `generate()` fast for these (under ~10 ms), since it runs every frame while playing. Only animate parameters whose output changes *smoothly*: chaotic systems like attractors produce a completely different point cloud for every tiny change, which flickers.
