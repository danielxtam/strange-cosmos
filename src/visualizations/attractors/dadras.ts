import { num } from '../../core/types'
import { defineAttractor } from './attractor'

export const dadras = defineAttractor({
  id: 'dadras',
  name: 'Dadras',
  description:
    'Sara Dadras and Hamid Momeni introduced this system in 2009. A point moves in three directions, and the push in each one depends partly on the other two multiplied together. Those combined pushes bend its path into two twisted lobes, like a looping ribbon.',
  coefficients: {
    a: num(3, 1, 5, 0.01),
    b: num(2.7, 1, 4, 0.01),
    c: num(1.7, 0.5, 3, 0.01),
    d: num(2, 1, 4, 0.01),
    e: num(9, 5, 12, 0.01),
  },
  system: ({ a, b, c, d, e }) => (x, y, z, out) => {
    out[0] = y - a * x + b * y * z
    out[1] = c * y - x * z + z
    out[2] = d * x * y - e * z
  },
  start: [1.1, 2.1, -2],
  dt: num(0.005, 0.001, 0.015, 0.0005),
})
