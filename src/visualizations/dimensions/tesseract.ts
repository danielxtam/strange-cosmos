import { num, type Visualization } from '../../core/types'
import { edgesToCloud, rotateAndProject, type Vec4 } from './fourD'

/** The 16 vertices of a tesseract: every combination of (±1, ±1, ±1, ±1). */
const VERTICES: Vec4[] = Array.from({ length: 16 }, (_, i) => [0, 1, 2, 3].map((bit) => ((i >> bit) & 1 ? 1 : -1)) as Vec4)

/** The 32 edges: pairs of vertices that differ in exactly one coordinate. */
const EDGES: Array<[number, number]> = []
for (let a = 0; a < 16; a++) {
  for (let bit = 0; bit < 4; bit++) {
    const b = a ^ (1 << bit)
    if (a < b) EDGES.push([a, b])
  }
}

export const tesseract: Visualization = {
  id: 'tesseract',
  name: 'Tesseract',
  description:
    'A square is a cube’s flat cousin, and a tesseract is the next step up: a cube in four dimensions. It has 16 corners, each joined to four others. You are seeing its 3D shadow, so as it turns through the fourth dimension, the inner and outer cubes seem to swap places.',
  colorBy: '4D depth',
  pointSize: 32.5,
  autoplay: true,
  params: {
    xw: { ...num(25, 0, 360, 0.5, 'rotate XW (°)'), animate: { speed: 24, mode: 'wrap' } },
    yw: num(0, 0, 360, 0.5, 'rotate YW (°)'),
    zw: { ...num(15, 0, 360, 0.5, 'rotate ZW (°)'), animate: { speed: 11, mode: 'wrap' } },
    distance: num(3, 2.5, 10, 0.05, '4D camera distance'),
    detail: num(600, 50, 2_000, 50, 'points per edge'),
  },
  generate({ xw, yw, zw, distance, detail }) {
    const projected = rotateAndProject(VERTICES, { xw, yw, zw }, distance)
    // Vertices have |w| ≤ 2 (they lie on a 4D sphere of radius 2).
    const { positions, scalars } = edgesToCloud(projected, EDGES, Math.round(detail), 2)
    // Fixed scale: the outer cube at rest fills the screen, and stays put as you rotate.
    return { positions, scalars, extent: distance / (distance - 1) }
  },
}
