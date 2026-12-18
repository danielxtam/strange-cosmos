/** Shared 4D helpers: rotate shapes through the 4th dimension and project their edges to 3D. */

export type Vec4 = [number, number, number, number]

export interface Projected {
  x: number
  y: number
  z: number
  /** The 4th coordinate after rotation, before projection (used for coloring). */
  w: number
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

/**
 * Rotate each vertex through the XW, YW and ZW planes (angles in degrees), then
 * project 4D → 3D with a perspective divide on w, from a 4D camera at w = distance.
 */
export function rotateAndProject(
  vertices: readonly Vec4[],
  angles: { xw: number; yw: number; zw: number },
  distance: number,
): Projected[] {
  return vertices.map((v) => {
    const p = [...v]
    rotate(p, 0, 3, angles.xw * DEG)
    rotate(p, 1, 3, angles.yw * DEG)
    rotate(p, 2, 3, angles.zw * DEG)
    const s = distance / (distance - p[3])
    return { x: p[0] * s, y: p[1] * s, z: p[2] * s, w: p[3] }
  })
}

/**
 * Turn edges into a point cloud: `perEdge` points evenly along each edge.
 * Interpolating projected endpoints is exact, since perspective projection keeps lines straight.
 * Color is the interpolated w, mapped from [-radius, radius] to [0, 1].
 */
export function edgesToCloud(
  projected: readonly Projected[],
  edges: ReadonlyArray<readonly [number, number]>,
  perEdge: number,
  radius: number,
): { positions: Float32Array; scalars: Float32Array } {
  const positions = new Float32Array(edges.length * perEdge * 3)
  const scalars = new Float32Array(edges.length * perEdge)
  let k = 0
  for (const [ia, ib] of edges) {
    const a = projected[ia]
    const b = projected[ib]
    for (let t = 0; t < perEdge; t++) {
      const f = perEdge === 1 ? 0.5 : t / (perEdge - 1)
      positions[k * 3] = a.x + (b.x - a.x) * f
      positions[k * 3 + 1] = a.y + (b.y - a.y) * f
      positions[k * 3 + 2] = a.z + (b.z - a.z) * f
      scalars[k] = (a.w + (b.w - a.w) * f + radius) / (2 * radius)
      k++
    }
  }
  return { positions, scalars }
}

/** Edges of a regular polytope: every pair of vertices at the minimum distance apart. */
export function edgesByMinDistance(vertices: readonly Vec4[]): Array<[number, number]> {
  const d2 = (a: Vec4, b: Vec4) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2 + (a[3] - b[3]) ** 2
  let min = Infinity
  for (let i = 0; i < vertices.length; i++)
    for (let j = i + 1; j < vertices.length; j++) min = Math.min(min, d2(vertices[i], vertices[j]))
  const edges: Array<[number, number]> = []
  for (let i = 0; i < vertices.length; i++)
    for (let j = i + 1; j < vertices.length; j++) if (d2(vertices[i], vertices[j]) < min * (1 + 1e-6)) edges.push([i, j])
  return edges
}
