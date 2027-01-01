import { num, type Visualization } from '../../core/types'
import { seededRandom } from '../../math/random'

export const barnsleyFern: Visualization = {
  id: 'fern',
  name: 'Barnsley Fern',
  description:
    'In 1988, Michael Barnsley showed that four simple rules can draw a convincing fern. One makes the stem, and the others shrink, tilt and shift the whole fern to make its leaves. Pick a rule at random, move the point, and repeat: every leaf becomes a small copy of the whole.',
  colorBy: 'which rule',
  colorLabels: ['stem', 'right leaflets'],
  pointSize: 12,
  opacity: 0.55, // very dense: keep it from washing out
  params: {
    points: num(250_000, 20_000, 800_000, 10_000, 'points'),
    curl: num(0.35, -1, 1, 0.01, 'leaflet curl'),
    twist: num(4, -20, 20, 0.1, 'stem twist (°)'),
    seed: num(1, 1, 999, 1, 'random seed'),
  },
  generate({ points, curl, twist, seed }) {
    const random = seededRandom(seed)
    const count = Math.round(points)
    const positions = new Float32Array(count * 3)
    const scalars = new Float32Array(count)
    const ct = Math.cos((twist * Math.PI) / 180)
    const st = Math.sin((twist * Math.PI) / 180)

    // Fern coordinates: x sideways, y up the stem, z out of the plane.
    let x = 0
    let y = 0
    let z = 0
    const warmup = 30
    for (let i = -warmup; i < count; i++) {
      const r = random()
      let nx: number
      let ny: number
      let nz: number
      let rule: number
      if (r < 0.01) {
        // Stem
        nx = 0
        ny = 0.16 * y
        nz = 0
        rule = 0
      } else if (r < 0.86) {
        // Successively smaller copies up the frond, rotated about the stem by `twist`.
        const fx = 0.85 * x + 0.04 * y
        nz = 0.85 * z
        ny = -0.04 * x + 0.85 * y + 1.6
        nx = fx * ct - nz * st
        nz = fx * st + nz * ct
        rule = 1
      } else if (r < 0.93) {
        // Left leaflet, tilted out of the plane by `curl`.
        nx = 0.2 * x - 0.26 * y
        ny = 0.23 * x + 0.22 * y + 1.6
        nz = 0.2 * z + curl * Math.abs(nx)
        rule = 2
      } else {
        // Right leaflet, tilted the same way so the frond cups.
        nx = -0.15 * x + 0.28 * y
        ny = 0.26 * x + 0.24 * y + 0.44
        nz = 0.2 * z + curl * Math.abs(nx)
        rule = 3
      }
      x = nx
      y = ny
      z = nz
      if (i < 0) continue
      positions[i * 3] = x
      // Fern "up" (y) becomes the vertical axis (z in the math convention).
      positions[i * 3 + 1] = z
      positions[i * 3 + 2] = y
      scalars[i] = rule / 3
    }
    return { positions, scalars }
  },
}
