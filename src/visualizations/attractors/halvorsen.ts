import { num } from '../../core/types'
import { defineAttractor } from './attractor'

export const halvorsen = defineAttractor({
  id: 'halvorsen',
  name: 'Halvorsen',
  description:
    'A three-lobed attractor with rotational symmetry — each variable is driven by the other two plus a quadratic twist, giving it a propeller-like form.',
  coefficients: {
    a: num(1.89, 1, 3, 0.01),
  },
  system: ({ a }) => (x, y, z, out) => {
    out[0] = -a * x - 4 * y - 4 * z - y * y
    out[1] = -a * y - 4 * z - 4 * x - z * z
    out[2] = -a * z - 4 * x - 4 * y - x * x
  },
  start: [-1.48, -1.51, 2.04],
  dt: num(0.005, 0.001, 0.015, 0.001),
})
