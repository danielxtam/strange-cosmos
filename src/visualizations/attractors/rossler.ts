import { num } from '../../core/types'
import { defineAttractor } from './attractor'

export const rossler = defineAttractor({
  id: 'rossler',
  name: 'Rössler',
  description:
    'Otto Rössler designed this in 1976 as the simplest possible chaotic flow: a flat spiral that every so often gets flung upward and folded back onto itself. Raise c to watch it go through period doubling into chaos.',
  coefficients: {
    a: num(0.2, 0, 0.5, 0.001),
    b: num(0.2, 0, 2, 0.001),
    c: num(5.7, 1, 18, 0.01),
  },
  system: ({ a, b, c }) => (x, y, z, out) => {
    out[0] = -y - z
    out[1] = x + a * y
    out[2] = b + z * (x - c)
  },
  start: [1, 1, 1],
  dt: num(0.02, 0.002, 0.06, 0.001),
})
