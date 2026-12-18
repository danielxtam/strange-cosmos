import { num } from '../../core/types'
import { defineAttractor } from './attractor'

export const lorenz = defineAttractor({
  id: 'lorenz',
  name: 'Lorenz',
  description:
    'Edward Lorenz’s 1963 model of atmospheric convection — the butterfly that launched chaos theory. Tiny changes in starting conditions lead to wildly different paths.',
  coefficients: {
    sigma: num(10, 0, 30, 0.1, 'σ (sigma)'),
    rho: num(28, 0, 60, 0.1, 'ρ (rho)'),
    beta: num(8 / 3, 0, 8, 0.01, 'β (beta)'),
  },
  system: ({ sigma, rho, beta }) => (x, y, z, out) => {
    out[0] = sigma * (y - x)
    out[1] = x * (rho - z) - y
    out[2] = x * y - beta * z
  },
  start: [0.1, 0, 0],
  dt: num(0.005, 0.001, 0.02, 0.001),
})
