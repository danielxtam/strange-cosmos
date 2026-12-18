import { num, select, type Visualization } from '../../core/types'
import { seededRandom } from '../../math/random'

export const chladni: Visualization = {
  id: 'chladni',
  name: 'Chladni Patterns',
  description:
    'In 1787 Ernst Chladni scattered sand on a metal plate and drew a violin bow along its edge. The sand bounced off the moving parts and settled on the lines that stay still. Each pair of mode numbers (n, m) gives a different pattern. Height shows how far the plate swings at each point, so the sand lines sit where the surface crosses zero. (When n = m, only the “+” combination exists, so it is used automatically.)',
  colorBy: 'vibration',
  pointSize: 14,
  opacity: 0.55, // very dense: keep it from washing out
  params: {
    n: num(3, 1, 12, 1, 'mode n'),
    m: num(5, 1, 12, 1, 'mode m'),
    combination: select(['n,m − m,n', 'n,m + m,n'], 0, 'combination'),
    sand: num(80_000, 10_000, 300_000, 5_000, 'grains of sand'),
    sharpness: num(0.04, 0.005, 0.2, 0.001, 'line thickness'),
    relief: num(0.15, 0, 0.6, 0.01, 'vibration height'),
    seed: num(1, 1, 999, 1, 'random seed'),
  },
  generate({ n, m, combination, sand, sharpness, relief, seed }) {
    const N = Math.round(n)
    const M = Math.round(m)
    // With n = m the "−" combination cancels to zero everywhere (that mode doesn't exist
    // physically), so fall back to "+" rather than show a featureless plate.
    const sign = combination === 0 && N !== M ? -1 : 1
    const random = seededRandom(seed)
    // Standing wave on a square plate, x and y in [-1, 1].
    const field = (x: number, y: number) => {
      const u = ((x + 1) / 2) * Math.PI
      const v = ((y + 1) / 2) * Math.PI
      return (Math.cos(N * u) * Math.cos(M * v) + sign * Math.cos(M * u) * Math.cos(N * v)) / 2
    }

    // Sand density ∝ exp(−(field / thickness)²): high only near the still lines (field ≈ 0).
    // Tabulate that density on a fine grid once, then drop each grain into a cell chosen in
    // proportion to its density (inverse CDF), at a random spot inside the cell. This is much
    // faster than scattering grains everywhere and rejecting most of them.
    const G = 400
    const cdf = new Float64Array(G * G + 1)
    for (let j = 0; j < G; j++) {
      for (let i = 0; i < G; i++) {
        const f = field(((i + 0.5) / G) * 2 - 1, ((j + 0.5) / G) * 2 - 1)
        cdf[j * G + i + 1] = cdf[j * G + i] + Math.exp(-((f / sharpness) ** 2))
      }
    }
    const total = cdf[G * G]

    const count = Math.round(sand)
    const positions = new Float32Array(count * 3)
    const scalars = new Float32Array(count)
    for (let k = 0; k < count; k++) {
      const target = random() * total
      let lo = 0
      let hi = G * G
      while (hi - lo > 1) {
        const mid = (lo + hi) >> 1
        if (cdf[mid] <= target) lo = mid
        else hi = mid
      }
      const x = ((lo % G) + random()) / G * 2 - 1
      const y = (Math.floor(lo / G) + random()) / G * 2 - 1
      const f = field(x, y)
      positions[k * 3] = x
      positions[k * 3 + 1] = y
      positions[k * 3 + 2] = relief * f
      scalars[k] = Math.min(1, Math.abs(f) / (3 * sharpness))
    }

    return { positions, scalars, extent: 1.1 }
  },
}
