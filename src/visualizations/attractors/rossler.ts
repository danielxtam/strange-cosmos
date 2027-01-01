import { num } from '../../core/types'
import { defineAttractor } from './attractor'

export const rossler = defineAttractor({
  id: 'rossler',
  name: 'Rössler',
  description:
    'In 1976, Otto Rössler set out to build a chaotic system even simpler than Lorenz’s. A point spirals outward on a nearly flat disc. When it strays too far to one side, it is flung upward, then folded back into the spiral to start again.',
  coefficients: {
    // Above a ≈ 0.38, or at b = 0, the path flies off to infinity.
    a: num(0.2, 0, 0.38, 0.001),
    b: num(0.2, 0.001, 2, 0.001),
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
