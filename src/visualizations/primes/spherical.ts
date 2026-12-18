import { num, type Visualization } from '../../core/types'
import { normalizeGaps, primeGaps, primesUpTo } from '../../math/primes'

export const sphericalPrimes: Visualization = {
  id: 'spherical-primes',
  name: 'Spherical Primes',
  description:
    'Plot each prime p at distance p and angle p radians and spiral arms appear. They aren’t really about primes: 44/7 and 710/113 are close to 2π, so numbers 44 or 710 apart line up. Lift sets a second angle of lift × p, which wraps the flat pattern into 3D. Set lift to 0 for the classic flat version.',
  colorBy: 'prime gap',
  pointSize: 42.5,
  params: {
    limit: num(200_000, 1_000, 3_000_000, 1_000, 'up to n'),
    lift: num(0.5, 0, 2, 0.001, 'lift'),
  },
  generate({ limit, lift }) {
    const primes = primesUpTo(limit)
    const positions = new Float32Array(primes.length * 3)

    for (let i = 0; i < primes.length; i++) {
      const p = primes[i]
      const theta = p // azimuth, in radians
      const elevation = lift * p
      const flat = p * Math.cos(elevation)
      positions[i * 3] = flat * Math.cos(theta)
      positions[i * 3 + 1] = flat * Math.sin(theta)
      positions[i * 3 + 2] = p * Math.sin(elevation)
    }

    return { positions, scalars: normalizeGaps(primeGaps(primes)) }
  },
}
