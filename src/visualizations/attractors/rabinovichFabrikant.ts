import { num } from '../../core/types'
import { defineAttractor } from './attractor'

export const rabinovichFabrikant = defineAttractor({
  id: 'rabinovich-fabrikant',
  name: 'Rabinovich–Fabrikant',
  description:
    'A 1979 model of waves in non-equilibrium media (such as plasma). It is notoriously sensitive: nudging α or γ makes it alternate between chaos, simple loops and blowing up entirely. When it does blow up, the drawing stops early.',
  coefficients: {
    alpha: num(0.14, 0.01, 1.2, 0.001, 'α (alpha)'),
    gamma: num(0.1, 0.01, 1, 0.001, 'γ (gamma)'),
  },
  system: ({ alpha, gamma }) => (x, y, z, out) => {
    out[0] = y * (z - 1 + x * x) + gamma * x
    out[1] = x * (3 * z + 1 - x * x) + gamma * y
    out[2] = -2 * z * (alpha + x * y)
  },
  start: [-1, 0, 0.5],
  dt: num(0.005, 0.001, 0.02, 0.0005),
})
