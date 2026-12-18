import { num, type Visualization } from '../../core/types'
import { normalizeGaps, primeGaps, primesUpTo } from '../../math/primes'

export const sacksSpiral: Visualization = {
  id: 'sacks',
  name: 'Sacks Spiral',
  description:
    'Robert Sacks’ 1994 spiral: each integer n sits at radius √n and angle 2π√n, so the perfect squares line up along one ray. Primes gather on curves traced by prime-rich polynomials like Euler’s n² + n + 41. Height rises with n, bending the spiral into a bowl — look straight down to see the classic flat version.',
  colorBy: 'prime gap',
  pointSize: 42.5,
  params: {
    limit: num(150_000, 1_000, 3_000_000, 1_000, 'up to n'),
    height: num(0.6, 0, 2, 0.01, 'bowl depth'),
  },
  generate({ limit, height }) {
    const primes = primesUpTo(limit)
    const positions = new Float32Array(primes.length * 3)
    const maxR = Math.sqrt(limit)

    for (let i = 0; i < primes.length; i++) {
      const p = primes[i]
      const r = Math.sqrt(p)
      const theta = 2 * Math.PI * r
      positions[i * 3] = r * Math.cos(theta)
      positions[i * 3 + 1] = r * Math.sin(theta)
      positions[i * 3 + 2] = height * maxR * (p / limit)
    }

    return { positions, scalars: normalizeGaps(primeGaps(primes)) }
  },
}
