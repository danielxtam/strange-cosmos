import { num, type Visualization } from '../../core/types'
import { normalizeGaps, primeGaps, primesUpTo } from '../../math/primes'

export const ulamSpiral: Visualization = {
  id: 'ulam',
  name: 'Ulam Spiral',
  description:
    'Stanisław Ulam doodled this during a dull talk in 1963: write the integers in a square spiral and mark the primes. They fall on striking diagonal lines, each one a quadratic polynomial unusually rich in primes. Each prime is raised by the gap to the next prime, so long prime-free stretches show up as spikes.',
  colorBy: 'prime gap',
  pointSize: 37.5,
  params: {
    limit: num(250_000, 1_000, 4_000_000, 1_000, 'up to n'),
    height: num(0.25, 0, 1.5, 0.01, 'gap height'),
  },
  generate({ limit, height }) {
    const primes = primesUpTo(limit)
    const gaps = primeGaps(primes)
    const scalars = normalizeGaps(gaps)
    const positions = new Float32Array(primes.length * 3)
    const halfSide = Math.sqrt(limit) / 2

    // Walk the square spiral: legs of length 1, 1, 2, 2, 3, 3, … turning left each time.
    let x = 0
    let y = 0
    let dx = 1
    let dy = 0
    let legLength = 1
    let legProgress = 0
    let legsDone = 0
    let next = 0 // index of the next prime we're waiting to reach

    for (let n = 1; n <= limit && next < primes.length; n++) {
      if (n === primes[next]) {
        positions[next * 3] = x
        positions[next * 3 + 1] = y
        positions[next * 3 + 2] = height * halfSide * scalars[next]
        next++
      }
      x += dx
      y += dy
      if (++legProgress === legLength) {
        legProgress = 0
        ;[dx, dy] = [-dy, dx]
        if (++legsDone % 2 === 0) legLength++
      }
    }

    return { positions, scalars }
  },
}
