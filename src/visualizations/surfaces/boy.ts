import { num, type Visualization } from '../../core/types'

/** Minimal complex arithmetic for the Bryant–Kusner formula. */
type C = [number, number]
const mul = (a: C, b: C): C => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]]
const div = (a: C, b: C): C => {
  const d = b[0] * b[0] + b[1] * b[1]
  return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]
}
const add = (a: C, b: C): C => [a[0] + b[0], a[1] + b[1]]
const scale = (a: C, s: number): C => [a[0] * s, a[1] * s]

export const boysSurface: Visualization = {
  id: 'boys-surface',
  name: "Boy's Surface",
  description:
    'Werner Boy found this in 1901 when his teacher David Hilbert asked him to prove it couldn’t exist. It is the real projective plane, a surface where every straight line through the center comes back as a single point, squeezed into 3D with threefold symmetry. It passes through itself along three loops that meet at a single triple point.',
  colorBy: 'height',
  pointSize: 15,
  params: {
    rings: num(200, 40, 500, 10, 'rings'),
    spokes: num(360, 60, 900, 10, 'points per ring'),
  },
  generate({ rings, spokes }) {
    const nr = Math.round(rings)
    const ns = Math.round(spokes)
    const positions = new Float32Array(nr * ns * 3)
    const scalars = new Float32Array(nr * ns)
    const sqrt5 = Math.sqrt(5)
    let k = 0
    let zMin = Infinity
    let zMax = -Infinity

    // Bryant–Kusner parametrization over the closed unit disc |w| ≤ 1.
    for (let i = 0; i < nr; i++) {
      // Rings spaced so points have roughly even density over the disc (r ∝ √f).
      const rad = Math.sqrt((i + 0.5) / nr)
      for (let j = 0; j < ns; j++) {
        const theta = (2 * Math.PI * j) / ns
        const w: C = [rad * Math.cos(theta), rad * Math.sin(theta)]
        const w2 = mul(w, w)
        const w3 = mul(w2, w)
        const w4 = mul(w2, w2)
        const w6 = mul(w3, w3)
        const denom: C = add(add(w6, scale(w3, sqrt5)), [-1, 0])
        const g1 = -1.5 * div(mul(w, add([1, 0], scale(w4, -1))), denom)[1]
        const g2 = -1.5 * div(mul(w, add([1, 0], w4)), denom)[0]
        const g3 = div(add([1, 0], w6), denom)[1] - 0.5
        const g = g1 * g1 + g2 * g2 + g3 * g3
        const z = g3 / g
        positions[k * 3] = g1 / g
        positions[k * 3 + 1] = g2 / g
        positions[k * 3 + 2] = z
        zMin = Math.min(zMin, z)
        zMax = Math.max(zMax, z)
        k++
      }
    }
    const range = zMax - zMin || 1
    for (let i = 0; i < k; i++) scalars[i] = (positions[i * 3 + 2] - zMin) / range
    return { positions, scalars }
  },
}
