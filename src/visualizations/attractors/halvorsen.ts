import { num } from '../../core/types'
import { defineAttractor } from './attractor'

export const halvorsen = defineAttractor({
  id: 'halvorsen',
  name: 'Halvorsen',
  description:
    'Three directions follow exactly the same rule, each one pushed around by the other two. Because no direction is special, the path has three matching lobes, like a propeller. The single setting works like friction, holding the point back as it swings from lobe to lobe.',
  coefficients: {
    a: num(1.4, 1.25, 3, 0.01), // below 1.25 the path flies off to infinity
  },
  system: ({ a }) => (x, y, z, out) => {
    out[0] = -a * x - 4 * y - 4 * z - y * y
    out[1] = -a * y - 4 * z - 4 * x - z * z
    out[2] = -a * z - 4 * x - 4 * y - x * x
  },
  start: [-1.48, -1.51, 2.04],
  dt: num(0.005, 0.001, 0.015, 0.001),
})
