import { num, select, type Visualization } from '../../core/types'
import { seededRandom } from '../../math/random'

type Vec3 = [number, number, number]

/**
 * Each shape is a set of "attractor points" plus a contraction ratio. The chaos game
 * repeatedly jumps a fraction of the way toward a randomly chosen one, and the
 * visited points converge onto a self-similar fractal.
 */
interface Shape {
  name: string
  targets: Vec3[]
  ratio: number
}

/** All offsets in {-1, 0, 1}³ that satisfy `keep`. */
const grid = (keep: (o: Vec3) => boolean): Vec3[] => {
  const out: Vec3[] = []
  for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) for (let z = -1; z <= 1; z++) if (keep([x, y, z])) out.push([x, y, z])
  return out
}
const nonZero = (o: Vec3) => o.filter((v) => v !== 0).length

const SHAPES: Shape[] = [
  {
    name: 'Sierpiński tetrahedron',
    targets: [
      [1, 1, 1],
      [1, -1, -1],
      [-1, 1, -1],
      [-1, -1, 1],
    ],
    ratio: 1 / 2,
  },
  {
    name: 'Sierpiński pyramid',
    targets: [
      [1, 1, -0.8],
      [1, -1, -0.8],
      [-1, 1, -0.8],
      [-1, -1, -0.8],
      [0, 0, 1.2],
    ],
    ratio: 1 / 2,
  },
  // Ratio 1/3 shapes: jump to the matching sub-cube of a 3×3×3 grid.
  // Target = 1.5 × offset, so that with ratio 1/3 the copies sit exactly on that grid.
  { name: 'Menger sponge', targets: grid((o) => nonZero(o) >= 2).map((o) => o.map((v) => v * 1.5) as Vec3), ratio: 1 / 3 },
  { name: 'Vicsek fractal', targets: grid((o) => nonZero(o) <= 1).map((o) => o.map((v) => v * 1.5) as Vec3), ratio: 1 / 3 },
  { name: 'Cantor dust', targets: grid((o) => nonZero(o) === 3).map((o) => o.map((v) => v * 1.5) as Vec3), ratio: 1 / 3 },
]

export const chaosGame: Visualization = {
  id: 'chaos-game',
  name: 'Chaos Game',
  description:
    'Start anywhere. Pick one of a few fixed points at random and jump part of the way toward it. Repeat a few hundred thousand times. The randomness cancels out and the points settle onto a perfectly ordered fractal: each shape is made of smaller copies of itself, all the way down. Colors show which copy each point belongs to.',
  colorBy: 'sub-copy',
  pointSize: 12,
  opacity: 0.55, // very dense: keep it from washing out
  params: {
    shape: select(
      SHAPES.map((s) => s.name),
      0,
      'shape',
    ),
    points: num(250_000, 20_000, 800_000, 10_000, 'points'),
    seed: num(1, 1, 999, 1, 'random seed'),
  },
  generate({ shape, points, seed }) {
    const { targets, ratio } = SHAPES[Math.min(SHAPES.length - 1, Math.max(0, Math.round(shape)))]
    const random = seededRandom(seed)
    const count = Math.round(points)
    const positions = new Float32Array(count * 3)
    const scalars = new Float32Array(count)

    let x = 0
    let y = 0
    let z = 0
    const warmup = 30 // the first few jumps haven't converged onto the fractal yet
    for (let i = -warmup; i < count; i++) {
      const t = Math.floor(random() * targets.length)
      const target = targets[t]
      // Jump (1 − ratio) of the way toward the chosen target.
      x = target[0] + (x - target[0]) * ratio
      y = target[1] + (y - target[1]) * ratio
      z = target[2] + (z - target[2]) * ratio
      if (i < 0) continue
      positions[i * 3] = x
      positions[i * 3 + 1] = y
      positions[i * 3 + 2] = z
      scalars[i] = targets.length > 1 ? t / (targets.length - 1) : 0.5
    }
    return { positions, scalars, extent: 1.4 }
  },
}
