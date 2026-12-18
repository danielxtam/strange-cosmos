# Strange Cosmos

An interactive toy for exploring mathematical phenomena as 3D point clouds — strange attractors today, number sets (primes, …) next.

Built with [Three.js](https://threejs.org), [lil-gui](https://lil-gui.georgealways.com) and [Vite](https://vite.dev) + TypeScript.

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # static site in dist/
```

**Controls:** drag to orbit, scroll to zoom, right-drag to pan, `H` to hide the panel.
The URL hash always reflects the current visualization + parameters — copy it to share a configuration.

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
  visualizations/
    attractor.ts          defineAttractor(): turns ODE equations into a Visualization
    lorenz.ts aizawa.ts thomas.ts halvorsen.ts
    index.ts              registry
```

## Adding a visualization

Create a file in `src/visualizations/` that exports a `Visualization`:

```ts
export const myViz: Visualization = {
  id: 'my-viz',
  name: 'My Viz',
  description: 'Shown in the corner of the screen.',
  params: { n: { type: 'number', value: 1000, min: 10, max: 10000, step: 10 } },
  generate: ({ n }) => ({ positions: new Float32Array(/* xyz… */), scalars: /* optional 0–1 per point */ undefined }),
}
```

Then add it to the array in `src/visualizations/index.ts`. The GUI, URL state and rendering are automatic.
For an ODE-based attractor, use `defineAttractor()` and just write the equations.
