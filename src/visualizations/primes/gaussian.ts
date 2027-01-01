import { num, type Visualization } from '../../core/types'
import { primesUpTo } from '../../math/primes'

export const gaussianPrimes: Visualization = {
  id: 'gaussian-primes',
  name: 'Gaussian Primes',
  description:
    'In 1832, Carl Friedrich Gauss extended the whole numbers from a line to a flat grid. Primes work differently there: 5 can be split into smaller pieces, while 3 and 7 still can’t. Each point is a prime on that grid, raised higher the further it is from the center.',
  colorBy: 'norm',
  colorLabels: ['near center', 'far from center'],
  pointSize: 42.5,
  params: {
    radius: num(120, 10, 400, 1, 'radius'),
    height: num(0.5, 0, 2, 0.01, 'bowl depth'),
  },
  generate({ radius, height }) {
    const R = Math.round(radius)
    const maxNorm = 2 * R * R
    // Lookup table of ordinary primes up to the largest norm we'll test.
    const isPrime = new Uint8Array(maxNorm + 1)
    for (const p of primesUpTo(maxNorm)) isPrime[p] = 1

    const xs: number[] = []
    const ys: number[] = []
    const norms: number[] = []
    for (let a = -R; a <= R; a++) {
      for (let b = -R; b <= R; b++) {
        const norm = a * a + b * b
        if (norm > R * R) continue // keep it a disc, not a square
        // a + bi is a Gaussian prime iff: both parts nonzero and a² + b² is prime,
        // or one part is zero and the other is ±p with p prime and p ≡ 3 (mod 4).
        const m = Math.abs(a === 0 ? b : a)
        const prime = a !== 0 && b !== 0 ? isPrime[norm] === 1 : isPrime[m] === 1 && m % 4 === 3
        if (!prime) continue
        xs.push(a)
        ys.push(b)
        norms.push(norm)
      }
    }

    const count = xs.length
    const positions = new Float32Array(count * 3)
    const scalars = new Float32Array(count)
    const maxDisc = R * R
    for (let i = 0; i < count; i++) {
      positions[i * 3] = xs[i]
      positions[i * 3 + 1] = ys[i]
      // Scaled so a depth of 1 makes the bowl as tall as the disc's radius.
      positions[i * 3 + 2] = height * R * (norms[i] / maxDisc)
      scalars[i] = Math.sqrt(norms[i] / maxDisc)
    }
    return { positions, scalars }
  },
}
