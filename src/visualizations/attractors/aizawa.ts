import { num } from '../../core/types'
import { defineAttractor } from './attractor'

export const aizawa = defineAttractor({
  id: 'aizawa',
  name: 'Aizawa',
  description:
    'Imagine a sphere with a tunnel drilled through its middle. A single point circles around the vertical axis, drifting outward and back in as its height changes. It winds over the outside of the sphere, then dives through the tunnel and starts again.',
  coefficients: {
    a: num(0.95, 0, 2, 0.01),
    b: num(0.7, 0, 2, 0.01),
    c: num(0.6, 0, 2, 0.01),
    d: num(3.5, 0, 6, 0.01),
    e: num(0.25, 0, 1, 0.01),
    f: num(0.1, 0, 1, 0.01),
  },
  system: ({ a, b, c, d, e, f }) => (x, y, z, out) => {
    out[0] = (z - b) * x - d * y
    out[1] = d * x + (z - b) * y
    out[2] = c + a * z - (z * z * z) / 3 - (x * x + y * y) * (1 + e * z) + f * z * x * x * x
  },
  start: [0.1, 0, 0],
  dt: num(0.01, 0.001, 0.03, 0.001),
})
