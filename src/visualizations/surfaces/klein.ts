import { num, select, type Visualization } from '../../core/types'

type Vec3 = [number, number, number]

/** The classic "bottle" immersion: the neck passes through the side and opens into the base. */
function bottle(u: number, v: number): Vec3 {
  const cu = Math.cos(u)
  const su = Math.sin(u)
  const cv = Math.cos(v)
  const sv = Math.sin(v)
  const x =
    (-2 / 15) *
    cu *
    (3 * cv - 30 * su + 90 * cu ** 4 * su - 60 * cu ** 6 * su + 5 * cu * cv * su)
  const y =
    (-1 / 15) *
    su *
    (3 * cv -
      3 * cu ** 2 * cv -
      48 * cu ** 4 * cv +
      48 * cu ** 6 * cv -
      60 * su +
      5 * cu * cv * su -
      5 * cu ** 3 * cv * su -
      80 * cu ** 5 * cv * su +
      80 * cu ** 7 * cv * su)
  const z = (2 / 15) * (3 + 5 * cu * su) * sv
  // The formula's long axis is y, from the base (y = 0) up to the top of the neck.
  // Stand it upright (math z = up) with a proper rotation: (x, y, z) → (x, −z, y).
  return [x, -z, y]
}

/** The "figure-8" immersion: a figure-8 cross-section swept around a circle with a half twist. */
function figure8(u: number, v: number): Vec3 {
  const r = 2
  const a = r + Math.cos(u / 2) * Math.sin(v) - Math.sin(u / 2) * Math.sin(2 * v)
  return [a * Math.cos(u), a * Math.sin(u), Math.sin(u / 2) * Math.sin(v) + Math.cos(u / 2) * Math.sin(2 * v)]
}

const SHAPES = [
  { name: 'bottle', fn: bottle, uMax: Math.PI },
  { name: 'figure-8', fn: figure8, uMax: 2 * Math.PI },
]

export const kleinBottle: Visualization = {
  id: 'klein-bottle',
  name: 'Klein Bottle',
  description:
    'In 1882, Felix Klein described a surface with no inside or outside: an ant could walk everywhere on it without ever crossing an edge. To make one, bend a tube around and join its ends from the wrong side. That takes a fourth dimension, so in 3D the neck has to pass through the wall.',
  colorBy: 'position along surface',
  colorLabels: ['start of surface', 'end of surface'],
  pointSize: 15,
  params: {
    shape: select(
      SHAPES.map((s) => s.name),
      0,
      'form',
    ),
    resolution: num(260, 60, 600, 10, 'resolution'),
  },
  generate({ shape, resolution }) {
    const { fn, uMax } = SHAPES[Math.min(SHAPES.length - 1, Math.max(0, Math.round(shape)))]
    const nu = Math.round(resolution)
    const nv = Math.round(resolution / 2)
    const positions = new Float32Array(nu * nv * 3)
    const scalars = new Float32Array(nu * nv)
    let k = 0
    for (let i = 0; i < nu; i++) {
      const u = (i / nu) * uMax
      for (let j = 0; j < nv; j++) {
        const v = (j / nv) * 2 * Math.PI
        const [x, y, z] = fn(u, v)
        positions[k * 3] = x
        positions[k * 3 + 1] = y
        positions[k * 3 + 2] = z
        scalars[k] = i / nu
        k++
      }
    }
    return { positions, scalars }
  },
}
