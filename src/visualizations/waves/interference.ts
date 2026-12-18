import { num, type Visualization } from '../../core/types'

/** Half-width of the simulated water surface, in arbitrary length units. */
const HALF_SIZE = 20

export const waveInterference: Visualization = {
  id: 'interference',
  name: 'Wave Interference',
  description:
    'Ripples spread from several point sources and add together. Where crests meet crests the surface rises; where crests meet troughs they cancel, leaving calm lines that fan outward. Two sources give the pattern behind Young’s double-slit experiment. The waves move on their own; switch off ▶ animate to drag the phase by hand.',
  colorBy: 'height',
  pointSize: 10,
  opacity: 0.55, // very dense: keep it from washing out
  autoplay: true,
  params: {
    sources: num(2, 1, 8, 1, 'sources'),
    spacing: num(6, 0, 30, 0.1, 'source spacing'),
    wavelength: num(2, 0.3, 8, 0.05, 'wavelength'),
    height: num(1.5, 0, 5, 0.05, 'wave height'),
    phase: { ...num(0, 0, 360, 1, 'phase (°)'), animate: { speed: 90, mode: 'wrap' } },
    falloff: num(0.05, 0, 0.5, 0.005, 'falloff'),
    resolution: num(300, 50, 600, 10, 'grid resolution'),
  },
  generate({ sources, spacing, wavelength, height, phase, falloff, resolution }) {
    // Sources sit evenly on a circle of diameter `spacing` (a single source sits at the center).
    const n = Math.round(sources)
    const sx: number[] = []
    const sy: number[] = []
    for (let i = 0; i < n; i++) {
      const angle = (2 * Math.PI * i) / n
      const r = n === 1 ? 0 : spacing / 2
      sx.push(r * Math.cos(angle))
      sy.push(r * Math.sin(angle))
    }

    const k = (2 * Math.PI) / wavelength
    const phi = (phase * Math.PI) / 180
    const res = Math.round(resolution)
    const positions = new Float32Array(res * res * 3)
    const scalars = new Float32Array(res * res)
    let p = 0

    for (let j = 0; j < res; j++) {
      const y = -HALF_SIZE + (2 * HALF_SIZE * j) / (res - 1)
      for (let i = 0; i < res; i++) {
        const x = -HALF_SIZE + (2 * HALF_SIZE * i) / (res - 1)

        // Superposition: sum of circular waves, each fading with distance. Divided by n so it stays in [-1, 1].
        let field = 0
        for (let s = 0; s < n; s++) {
          const r = Math.hypot(x - sx[s], y - sy[s])
          field += Math.cos(k * r - phi) / (1 + falloff * r)
        }
        field /= n

        positions[p * 3] = x
        positions[p * 3 + 1] = y
        positions[p * 3 + 2] = height * field
        scalars[p] = (field + 1) / 2
        p++
      }
    }

    return { positions, scalars, extent: HALF_SIZE }
  },
}
