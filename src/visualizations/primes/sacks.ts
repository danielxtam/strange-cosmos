import { num, type Visualization } from '../../core/types'
import { normalizeGaps, primeGaps, primesUpTo } from '../../math/primes'

export const sacksSpiral: Visualization = {
  id: 'sacks',
  name: 'Sacks Spiral',
  description:
    'In 1994, Robert Sacks wound the whole numbers into a spiral and marked the primes, which gather along curves. Each number’s square root sets both its distance from the center and how many turns it has made, so the perfect squares would all land on one straight line.',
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
