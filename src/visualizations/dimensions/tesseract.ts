import { num, type Visualization } from '../../core/types'

/** The 16 vertices of a tesseract: every combination of (±1, ±1, ±1, ±1). */
const VERTICES: number[][] = Array.from({ length: 16 }, (_, i) => [0, 1, 2, 3].map((bit) => ((i >> bit) & 1 ? 1 : -1)))

/** The 32 edges: pairs of vertices that differ in exactly one coordinate. */
const EDGES: Array<[number, number]> = []
for (let a = 0; a < 16; a++) {
  for (let bit = 0; bit < 4; bit++) {
    const b = a ^ (1 << bit)
    if (a < b) EDGES.push([a, b])
  }
}

const DEG = Math.PI / 180

/** Rotate point `p` in the plane spanned by axes i and j. Mutates p. */
function rotate(p: number[], i: number, j: number, angle: number): void {
  const c = Math.cos(angle)
  const s = Math.sin(angle)
  const a = p[i]
  const b = p[j]
  p[i] = a * c - b * s
  p[j] = a * s + b * c
}

export const tesseract: Visualization = {
  id: 'tesseract',
  name: 'Tesseract',
  description:
    'The four-dimensional cube: 16 corners, 32 edges, 8 cubic cells. You see its shadow in 3D, like a cube drawn on paper. Rotating it through the fourth dimension (the XW, YW and ZW planes) makes the inner cube swell outward until it swaps places with the outer one. Ordinary 3D rotation is left to the camera. It turns on its own; switch off ▶ animate to set the angles by hand.',
  colorBy: '4D depth',
  pointSize: 26,
  autoplay: true,
  params: {
    xw: { ...num(25, 0, 360, 0.5, 'rotate XW (°)'), animate: { speed: 24, mode: 'wrap' } },
    yw: num(0, 0, 360, 0.5, 'rotate YW (°)'),
    zw: { ...num(15, 0, 360, 0.5, 'rotate ZW (°)'), animate: { speed: 11, mode: 'wrap' } },
    distance: num(3, 2.5, 10, 0.05, '4D camera distance'),
    detail: num(600, 50, 2_000, 50, 'points per edge'),
  },
  generate({ xw, yw, zw, distance, detail }) {
    // Rotate the vertices in 4D, then project 4D → 3D with a perspective divide on w.
    const projected = VERTICES.map((v) => {
      const p = [...v]
      rotate(p, 0, 3, xw * DEG)
      rotate(p, 1, 3, yw * DEG)
      rotate(p, 2, 3, zw * DEG)
      const s = distance / (distance - p[3])
      return { x: p[0] * s, y: p[1] * s, z: p[2] * s, w: p[3] }
    })

    const perEdge = Math.round(detail)
    const positions = new Float32Array(EDGES.length * perEdge * 3)
    const scalars = new Float32Array(EDGES.length * perEdge)
    let k = 0

    // Interpolating the projected endpoints is exact: perspective projection maps straight lines to straight lines.
    for (const [ia, ib] of EDGES) {
      const a = projected[ia]
      const b = projected[ib]
      for (let t = 0; t < perEdge; t++) {
        const f = perEdge === 1 ? 0.5 : t / (perEdge - 1)
        positions[k * 3] = a.x + (b.x - a.x) * f
        positions[k * 3 + 1] = a.y + (b.y - a.y) * f
        positions[k * 3 + 2] = a.z + (b.z - a.z) * f
        // Vertices have |w| ≤ 2 (they lie on a 4D sphere of radius 2).
        scalars[k] = (a.w + (b.w - a.w) * f + 2) / 4
        k++
      }
    }

    // Fixed scale: the outer cube at rest fills the screen, and stays put as you rotate.
    return { positions, scalars, extent: distance / (distance - 1) }
  },
}
