import { num, type Visualization } from '../../core/types'

const DEG = Math.PI / 180
const GOLDEN_ANGLE = 180 * (3 - Math.sqrt(5)) // ≈ 137.5078°

export const phyllotaxis: Visualization = {
  id: 'phyllotaxis',
  name: 'Phyllotaxis',
  description:
    'Sunflowers pack their seeds with one simple habit: each new seed is turned by the same angle from the last. At about 137.5 degrees, the golden angle, seeds never line up and no space is wasted. Watch the spirals break into straight spokes as the angle drifts away from it.',
  colorBy: 'seed age',
  colorLabels: ['newest seeds', 'oldest seeds'],
  pointSize: 50,
  autoplay: true,
  params: {
    // Capped at 10k: while animating, the outermost seed moves (seeds × speed)°/s, so more would strobe.
    seeds: num(3_000, 200, 10_000, 100, 'seeds'),
    angle: {
      ...num(GOLDEN_ANGLE, 130, 145, 0.0001, 'angle (°)'),
      // A narrow, slow sweep around golden: the outermost seeds move fastest, so keep it gentle.
      animate: { speed: 0.02, mode: 'bounce', min: GOLDEN_ANGLE - 0.4, max: GOLDEN_ANGLE + 0.4 },
    },
    curl: num(0.5, 0, 1, 0.01, 'curl (disc → sphere)'),
  },
  generate({ seeds, angle, curl }) {
    const n = Math.round(seeds)
    const positions = new Float32Array(n * 3)
    const scalars = new Float32Array(n)
    for (let i = 0; i < n; i++) {
      const f = (i + 0.5) / n
      const theta = i * angle * DEG
      // Flat sunflower: radius ∝ √i keeps the seeds evenly spaced.
      const r = Math.sqrt(f)
      const flatX = r * Math.cos(theta)
      const flatY = r * Math.sin(theta)
      // Fibonacci sphere: the same angle, with even area per seed over a sphere instead.
      const polar = Math.acos(1 - 2 * f)
      const sphX = Math.sin(polar) * Math.cos(theta)
      const sphY = Math.sin(polar) * Math.sin(theta)
      const sphZ = Math.cos(polar)
      positions[i * 3] = flatX + (sphX - flatX) * curl
      positions[i * 3 + 1] = flatY + (sphY - flatY) * curl
      positions[i * 3 + 2] = sphZ * curl
      scalars[i] = 1 - f // the oldest seeds are at the center
    }
    return { positions, scalars, extent: 1.1 }
  },
}
