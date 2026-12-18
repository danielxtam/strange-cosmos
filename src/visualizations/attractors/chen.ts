import { num } from '../../core/types'
import { defineAttractor } from './attractor'

export const chen = defineAttractor({
  id: 'chen',
  name: 'Chen',
  description:
    'Guanrong Chen found this cousin of the Lorenz system in 1999, while working on how to control chaos. It has a similar two-winged form, but its wings are more tightly wound and connected in a different way.',
  coefficients: {
    a: num(35, 20, 50, 0.1),
    b: num(3, 1, 6, 0.01),
    c: num(28, 15, 32, 0.1),
  },
  system: ({ a, b, c }) => (x, y, z, out) => {
    out[0] = a * (y - x)
    out[1] = (c - a) * x - x * z + c * y
    out[2] = x * y - b * z
  },
  start: [-0.1, 0.5, -0.6],
  dt: num(0.002, 0.0005, 0.005, 0.0001),
})
