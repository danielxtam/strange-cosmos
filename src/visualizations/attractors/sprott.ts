import { num } from '../../core/types'
import { defineAttractor } from './attractor'

export const sprott = defineAttractor({
  id: 'sprott',
  name: 'Sprott',
  description:
    'Julien Clinton Sprott has spent decades searching for the simplest equations that can produce chaos. This 2014 system of his traces a twisted, shell-like loop from just two coefficients.',
  coefficients: {
    a: num(2.07, 1.5, 2.5, 0.001),
    b: num(1.79, 1.2, 2.2, 0.001),
  },
  system: ({ a, b }) => (x, y, z, out) => {
    out[0] = y + a * x * y + x * z
    out[1] = 1 - b * x * x + y * z
    out[2] = x - x * x - y * y
  },
  start: [0.63, 0.47, -0.54],
  dt: num(0.01, 0.002, 0.03, 0.001),
})
