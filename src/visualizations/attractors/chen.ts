import { num } from '../../core/types'
import { defineAttractor } from './attractor'

export const chen = defineAttractor({
  id: 'chen',
  name: 'Chen',
  description:
    'In 1999, Guanrong Chen was looking for ways to make calm systems chaotic when he found this close cousin of Lorenz’s butterfly. The ingredients are nearly the same, but one direction now feeds its own growth instead of fading. That winds the two wings together more tightly.',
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
