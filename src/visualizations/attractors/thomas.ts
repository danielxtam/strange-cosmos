import { num } from '../../core/types'
import { defineAttractor } from './attractor'

export const thomas = defineAttractor({
  id: 'thomas',
  name: 'Thomas',
  description:
    'René Thomas was a biologist who studied feedback loops in living cells. In his system, three directions push each other in a circle: y drives x, z drives y and x drives z, while friction slows them all. The less friction there is, the further the point wanders.',
  coefficients: {
    b: num(0.208186, 0.01, 0.35, 0.0001),
  },
  system: ({ b }) => (x, y, z, out) => {
    out[0] = Math.sin(y) - b * x
    out[1] = Math.sin(z) - b * y
    out[2] = Math.sin(x) - b * z
  },
  start: [0.1, 0, 0],
  dt: num(0.05, 0.005, 0.2, 0.005),
  warmup: 2_000,
})
