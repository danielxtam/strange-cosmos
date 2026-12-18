import { num, select, type Visualization } from '../../core/types'
import { edgesByMinDistance, edgesToCloud, rotateAndProject, type Vec4 } from './fourD'

const PHI = (1 + Math.sqrt(5)) / 2

const normalize = (v: Vec4): Vec4 => {
  const len = Math.hypot(...v)
  return v.map((x) => x / len) as Vec4
}

/** All sign combinations of the nonzero entries of v. */
function signVariants(v: Vec4): Vec4[] {
  let out: Vec4[] = [v]
  for (let i = 0; i < 4; i++) {
    if (v[i] === 0) continue
    out = out.flatMap((p) => {
      const q = [...p] as Vec4
      q[i] = -q[i]
      return [p, q]
    })
  }
  return out
}

/** Permutations of [0,1,2,3], tagged with parity (even = an even number of swaps). */
function permutations(): Array<{ perm: number[]; even: boolean }> {
  const result: Array<{ perm: number[]; even: boolean }> = []
  const recurse = (prefix: number[], rest: number[]) => {
    if (rest.length === 0) {
      let inversions = 0
      for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) if (prefix[i] > prefix[j]) inversions++
      result.push({ perm: prefix, even: inversions % 2 === 0 })
      return
    }
    rest.forEach((x, i) => recurse([...prefix, x], [...rest.slice(0, i), ...rest.slice(i + 1)]))
  }
  recurse([], [0, 1, 2, 3])
  return result
}

/** Unique vectors (rounded, to merge duplicates from permuting equal entries). */
function unique(vs: Vec4[]): Vec4[] {
  const seen = new Map<string, Vec4>()
  for (const v of vs) seen.set(v.map((x) => x.toFixed(6)).join(','), v)
  return [...seen.values()]
}

const permute = (v: Vec4, perm: number[]): Vec4 => perm.map((i) => v[i]) as Vec4

/** Vertex sets of the regular 4D polytopes, all scaled to radius 1. */
const SHAPES: Array<{ name: string; vertices: Vec4[] }> = [
  {
    // 4D simplex: 5 mutually equidistant points.
    name: '5-cell (simplex)',
    vertices: (
      [
        [1, 1, 1, -1 / Math.sqrt(5)],
        [1, -1, -1, -1 / Math.sqrt(5)],
        [-1, 1, -1, -1 / Math.sqrt(5)],
        [-1, -1, 1, -1 / Math.sqrt(5)],
        [0, 0, 0, Math.sqrt(5) - 1 / Math.sqrt(5)],
      ] as Vec4[]
    ).map(normalize),
  },
  {
    // 4D cross-polytope: ±1 on each axis.
    name: '16-cell',
    vertices: unique(permutations().flatMap(({ perm }) => signVariants(permute([1, 0, 0, 0], perm)))),
  },
  {
    // Unique to 4D: no 3D analogue. Permutations of (±1, ±1, 0, 0).
    name: '24-cell',
    vertices: unique(permutations().flatMap(({ perm }) => signVariants(permute([1, 1, 0, 0], perm)))).map(normalize),
  },
  {
    // 120 vertices: the 16-cell and tesseract vertices, plus even permutations of ½(±φ, ±1, ±1/φ, 0).
    name: '600-cell',
    vertices: unique([
      ...permutations().flatMap(({ perm }) => signVariants(permute([1, 0, 0, 0], perm))),
      ...signVariants([0.5, 0.5, 0.5, 0.5]),
      ...permutations()
        .filter((p) => p.even)
        .flatMap(({ perm }) => signVariants(permute([PHI / 2, 0.5, 1 / (2 * PHI), 0], perm))),
    ]),
  },
]

const EDGES = SHAPES.map((s) => edgesByMinDistance(s.vertices))

export const polytopes: Visualization = {
  id: 'polytopes',
  name: '4D Polytopes',
  description:
    'The 4D relatives of the Platonic solids, rotating through the fourth dimension. The 5-cell is the 4D tetrahedron and the 16-cell the 4D octahedron. The 24-cell has no 3D counterpart at all. The 600-cell is built from 600 tetrahedra, five around every edge, with 120 corners and 720 edges.',
  colorBy: '4D depth',
  pointSize: 27.5,
  autoplay: true,
  params: {
    shape: select(
      SHAPES.map((s) => s.name),
      2,
      'shape',
    ),
    xw: { ...num(20, 0, 360, 0.5, 'rotate XW (°)'), animate: { speed: 18, mode: 'wrap' } },
    yw: num(0, 0, 360, 0.5, 'rotate YW (°)'),
    zw: { ...num(10, 0, 360, 0.5, 'rotate ZW (°)'), animate: { speed: 8, mode: 'wrap' } },
    distance: num(2, 1.4, 6, 0.05, '4D camera distance'),
    detail: num(60_000, 10_000, 200_000, 5_000, 'total points'),
  },
  generate({ shape, xw, yw, zw, distance, detail }) {
    const index = Math.min(SHAPES.length - 1, Math.max(0, Math.round(shape)))
    const edges = EDGES[index]
    const projected = rotateAndProject(SHAPES[index].vertices, { xw, yw, zw }, distance)
    // Spread the point budget across however many edges this shape has.
    const perEdge = Math.max(2, Math.round(detail / edges.length))
    const { positions, scalars } = edgesToCloud(projected, edges, perEdge, 1)
    return { positions, scalars, extent: (0.8 * distance) / (distance - 0.5) }
  },
}

/** Exposed for sanity checks: vertex and edge counts per shape. */
export const polytopeStats = SHAPES.map((s, i) => ({ name: s.name, vertices: s.vertices.length, edges: EDGES[i].length }))
