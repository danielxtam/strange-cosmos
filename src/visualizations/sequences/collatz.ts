import { num, type Visualization } from '../../core/types'

const DEG = Math.PI / 180

type Vec3 = [number, number, number]

/** Rotate vector v around unit axis k by angle (Rodrigues' formula). */
function rotateAround(v: Vec3, k: Vec3, angle: number): Vec3 {
  const c = Math.cos(angle)
  const s = Math.sin(angle)
  const dot = k[0] * v[0] + k[1] * v[1] + k[2] * v[2]
  const cross: Vec3 = [k[1] * v[2] - k[2] * v[1], k[2] * v[0] - k[0] * v[2], k[0] * v[1] - k[1] * v[0]]
  return [0, 1, 2].map((i) => v[i] * c + cross[i] * s + k[i] * dot * (1 - c)) as Vec3
}

const crossProduct = (a: Vec3, b: Vec3): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]

const normalize = (v: Vec3): Vec3 => {
  const len = Math.hypot(v[0], v[1], v[2]) || 1
  return [v[0] / len, v[1] / len, v[2] / len]
}

/**
 * Re-orthonormalize a (forward, up) frame (Gram–Schmidt). Hundreds of chained rotations
 * otherwise let rounding errors compound until the tree explodes into NaN.
 */
function orthonormalize(forward: Vec3, up: Vec3): [Vec3, Vec3] {
  const f = normalize(forward)
  const d = f[0] * up[0] + f[1] * up[1] + f[2] * up[2]
  return [f, normalize([up[0] - d * f[0], up[1] - d * f[1], up[2] - d * f[2]])]
}

interface Node {
  pos: Vec3
  /** Heading of the branch arriving at this node, plus an "up" vector to define turns. */
  forward: Vec3
  up: Vec3
  depth: number
}

export const collatzTree: Visualization = {
  id: 'collatz',
  name: 'Collatz Tree',
  description:
    'Pick a number. If it is even, halve it; if odd, triple it and add 1. Repeat. Every number ever tested eventually reaches 1, but nobody has proved that it always will. Here every path is drawn backwards from 1, turning one way for even numbers and another for odd ones. Shared paths merge, and the whole set grows into a branching coral.',
  colorBy: 'steps from 1',
  pointSize: 20,
  params: {
    count: num(3_000, 100, 20_000, 100, 'numbers 1…N'),
    evenTurn: num(8, -30, 30, 0.1, 'even turn (°)'),
    oddTurn: num(-16, -45, 45, 0.1, 'odd turn (°)'),
    twist: num(20, -90, 90, 0.5, 'twist (°)'),
    detail: num(4, 1, 12, 1, 'points per step'),
  },
  generate({ count, evenTurn, oddTurn, twist, detail }) {
    const N = Math.round(count)
    const perStep = Math.round(detail)
    const nodes = new Map<number, Node>()
    nodes.set(1, { pos: [0, 0, 0], forward: [0, 0, 1], up: [0, 1, 0], depth: 0 })
    const segments: Array<{ from: Node; to: Node }> = []

    for (let start = 2; start <= N; start++) {
      if (nodes.has(start)) continue
      // Walk forward until we reach a number already placed in the tree.
      const chain: number[] = []
      let v = start
      while (!nodes.has(v)) {
        chain.push(v)
        v = v % 2 === 0 ? v / 2 : 3 * v + 1
      }
      // Place the chain back down from that known ancestor, turning at every step.
      for (let i = chain.length - 1; i >= 0; i--) {
        const value = chain[i]
        const parent = nodes.get(i === chain.length - 1 ? v : chain[i + 1])!
        const right = normalize(crossProduct(parent.forward, parent.up))
        // Even numbers bend around "up", odd numbers around "right"; both roll by `twist`.
        let forward: Vec3
        let up = parent.up
        if (value % 2 === 0) {
          forward = rotateAround(parent.forward, parent.up, evenTurn * DEG)
        } else {
          forward = rotateAround(parent.forward, right, oddTurn * DEG)
          up = rotateAround(parent.up, right, oddTurn * DEG)
        }
        up = rotateAround(up, forward, twist * DEG)
        ;[forward, up] = orthonormalize(forward, up)
        const node: Node = {
          pos: [parent.pos[0] + forward[0], parent.pos[1] + forward[1], parent.pos[2] + forward[2]],
          forward,
          up,
          depth: parent.depth + 1,
        }
        nodes.set(value, node)
        segments.push({ from: parent, to: node })
      }
    }

    let maxDepth = 1
    for (const s of segments) maxDepth = Math.max(maxDepth, s.to.depth)

    const positions = new Float32Array(segments.length * perStep * 3)
    const scalars = new Float32Array(segments.length * perStep)
    let k = 0
    for (const { from, to } of segments) {
      for (let j = 0; j < perStep; j++) {
        const f = (j + 1) / perStep // skip f = 0: the parent node is drawn by its own segment
        positions[k * 3] = from.pos[0] + (to.pos[0] - from.pos[0]) * f
        positions[k * 3 + 1] = from.pos[1] + (to.pos[1] - from.pos[1]) * f
        positions[k * 3 + 2] = from.pos[2] + (to.pos[2] - from.pos[2]) * f
        scalars[k] = (from.depth + f) / maxDepth
        k++
      }
    }
    return { positions, scalars }
  },
}
