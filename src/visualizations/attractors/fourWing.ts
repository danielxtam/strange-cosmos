import { num } from '../../core/types'
import { defineAttractor } from './attractor'

export const fourWing = defineAttractor({
  id: 'four-wing',
  name: 'Four-Wing',
  description:
    'Lorenz’s butterfly has two wings, and this system has four. One direction feeds its own growth while the other two fade, and each is pushed by the other two multiplied together. The point circles one wing for a while, then jumps to another.',
  coefficients: {
    a: num(0.2, 0.05, 0.4, 0.001),
    b: num(0.01, -0.1, 0.1, 0.001),
    c: num(-0.4, -0.8, 0, 0.001),
  },
  system: ({ a, b, c }) => (x, y, z, out) => {
    out[0] = a * x + y * z
    out[1] = b * x + c * y - x * z
    out[2] = -z - x * y
  },
  start: [1.3, -0.18, 0.01],
  dt: num(0.04, 0.005, 0.1, 0.001),
  warmup: 2_000,
})
