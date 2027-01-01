import { num } from '../../core/types'
import { defineAttractor } from './attractor'

export const rabinovichFabrikant = defineAttractor({
  id: 'rabinovich-fabrikant',
  name: 'Rabinovich–Fabrikant',
  description:
    'In 1979, Mikhail Rabinovich and Anatoly Fabrikant were modelling waves in substances like plasma. The pushes on the point grow quickly as it moves away from the center, so the system is very touchy. A small nudge to either setting can turn chaos into a simple loop, or make it fly apart.',
  coefficients: {
    // Smaller alpha or larger gamma makes the path fly off to infinity.
    alpha: num(0.14, 0.125, 1.2, 0.001, 'α (alpha)'),
    gamma: num(0.1, 0.01, 0.11, 0.001, 'γ (gamma)'),
  },
  system: ({ alpha, gamma }) => (x, y, z, out) => {
    out[0] = y * (z - 1 + x * x) + gamma * x
    out[1] = x * (3 * z + 1 - x * x) + gamma * y
    out[2] = -2 * z * (alpha + x * y)
  },
  start: [-1, 0, 0.5],
  dt: num(0.005, 0.001, 0.02, 0.0005),
})
