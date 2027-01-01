import { num, type Visualization } from '../../core/types'

type Vec3 = [number, number, number]

const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b))

export const torusKnot: Visualization = {
  id: 'torus-knot',
  name: 'Torus Knot',
  description:
    'Wind a string around a doughnut, circling the hole p times while passing through it q times, then join the ends. If p and q share no common factor, you get a single loop, and it’s truly knotted when both are above 1. If they do share one, it splits into several linked loops.',
  colorBy: 'flow',
  colorLabels: ['band color 1', 'band color 2'],
  pointSize: 20,
  autoplay: true,
  params: {
    p: num(3, 1, 12, 1, 'p (around)'),
    q: num(7, 1, 12, 1, 'q (through)'),
    tube: num(0.18, 0.02, 0.5, 0.01, 'tube radius'),
    bands: num(12, 1, 40, 1, 'color bands'),
    flow: { ...num(0, 0, 1, 0.001, 'flow'), animate: { speed: 0.08, mode: 'wrap' } },
    length: num(1_500, 200, 6_000, 100, 'points along'),
    around: num(24, 4, 64, 1, 'points around tube'),
  },
  generate({ p, q, tube, bands, flow, length, around }) {
    const P = Math.round(p)
    const Q = Math.round(q)
    const along = Math.round(length)
    const ring = Math.round(around)
    const R = 1 // distance from the torus center to the middle of its tube
    const r = 0.45 // radius the knot winds at

    // If p and q share a factor d, the (p, q) curve is really d copies of the (p/d, q/d)
    // knot. Each copy is shifted around the tube by 2π/(d·p/d) so they interleave without touching.
    const d = gcd(P, Q)
    const p1 = P / d
    const q1 = Q / d
    const perLoop = Math.max(2, Math.round(along / d))

    const positions = new Float32Array(d * perLoop * ring * 3)
    const scalars = new Float32Array(d * perLoop * ring)
    const h = 1e-4
    let k = 0
    for (let loop = 0; loop < d; loop++) {
      const shift = (2 * Math.PI * loop) / (d * p1)
      const curve = (t: number): Vec3 => {
        const rr = R + r * Math.cos(q1 * t + shift)
        return [rr * Math.cos(p1 * t), rr * Math.sin(p1 * t), r * Math.sin(q1 * t + shift)]
      }
      for (let i = 0; i < perLoop; i++) {
        const f = i / perLoop
        const t = f * 2 * Math.PI
        const c = curve(t)
        // Tangent by central difference.
        const a = curve(t - h)
        const b = curve(t + h)
        let T: Vec3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]]
        const tl = Math.hypot(...T)
        T = [T[0] / tl, T[1] / tl, T[2] / tl]
        // Normal: from the torus core circle out to the curve, made perpendicular to T.
        // Stable everywhere (unlike the Frenet frame), so the tube never pinches.
        const core: Vec3 = [R * Math.cos(p1 * t), R * Math.sin(p1 * t), 0]
        let N: Vec3 = [c[0] - core[0], c[1] - core[1], c[2] - core[2]]
        const dot = N[0] * T[0] + N[1] * T[1] + N[2] * T[2]
        N = [N[0] - dot * T[0], N[1] - dot * T[1], N[2] - dot * T[2]]
        const nl = Math.hypot(...N)
        N = [N[0] / nl, N[1] / nl, N[2] / nl]
        const B: Vec3 = [T[1] * N[2] - T[2] * N[1], T[2] * N[0] - T[0] * N[2], T[0] * N[1] - T[1] * N[0]]

        // Smooth color bands that drift along the tube as `flow` advances.
        const band = 0.5 + 0.5 * Math.cos(2 * Math.PI * (f * Math.round(bands) - flow))
        for (let j = 0; j < ring; j++) {
          const angle = (2 * Math.PI * j) / ring
          const ca = Math.cos(angle) * tube
          const sa = Math.sin(angle) * tube
          positions[k * 3] = c[0] + N[0] * ca + B[0] * sa
          positions[k * 3 + 1] = c[1] + N[1] * ca + B[1] * sa
          positions[k * 3 + 2] = c[2] + N[2] * ca + B[2] * sa
          scalars[k] = band
          k++
        }
      }
    }
    return { positions, scalars, extent: 1.6 }
  },
}
