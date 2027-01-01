import { num, type Visualization } from '../../core/types'

export const mobiusStrip: Visualization = {
  id: 'mobius',
  name: 'Möbius Strip',
  description:
    'In 1858, August Möbius and Johann Listing each discovered this shape on their own. Give a strip of paper a half twist and join the ends, and it has only one side and one edge. An odd number of half twists always does this, while an even number gives two sides again.',
  colorBy: 'position across strip',
  colorLabels: ['color 1', 'color 2'],
  pointSize: 17.5,
  params: {
    twists: num(1, 0, 9, 1, 'half twists'),
    width: num(0.5, 0.1, 1, 0.01, 'width'),
    length: num(600, 100, 2_000, 10, 'points around'),
    across: num(60, 10, 200, 1, 'points across'),
  },
  generate({ twists, width, length, across }) {
    const k = Math.round(twists)
    const nu = Math.round(length)
    const nv = Math.round(across)
    const positions = new Float32Array(nu * nv * 3)
    const scalars = new Float32Array(nu * nv)
    let p = 0
    for (let i = 0; i < nu; i++) {
      const u = (i / nu) * 2 * Math.PI
      // The strip's cross-section rotates by k half-turns over one trip around.
      const c = Math.cos((k * u) / 2)
      const s = Math.sin((k * u) / 2)
      for (let j = 0; j < nv; j++) {
        const f = nv === 1 ? 0.5 : j / (nv - 1)
        const v = (f * 2 - 1) * width
        const radius = 1 + v * c
        positions[p * 3] = radius * Math.cos(u)
        positions[p * 3 + 1] = radius * Math.sin(u)
        positions[p * 3 + 2] = v * s
        scalars[p] = f
        p++
      }
    }
    return { positions, scalars, extent: 1.6 }
  },
}
