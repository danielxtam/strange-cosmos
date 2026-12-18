/**
 * Sieve of Eratosthenes. Returns all primes ≤ limit, in ascending order.
 * ~5 ms for limit = 1e6, ~30 ms for 5e6.
 */
export function primesUpTo(limit: number): Uint32Array {
  limit = Math.floor(limit)
  if (limit < 2) return new Uint32Array(0)

  const composite = new Uint8Array(limit + 1)
  for (let i = 2; i * i <= limit; i++) {
    if (composite[i]) continue
    for (let j = i * i; j <= limit; j += i) composite[j] = 1
  }

  let count = 0
  for (let i = 2; i <= limit; i++) if (!composite[i]) count++

  const primes = new Uint32Array(count)
  let k = 0
  for (let i = 2; i <= limit; i++) if (!composite[i]) primes[k++] = i
  return primes
}

/**
 * Gap from each prime to the next one (2 for twin primes, larger in sparse regions).
 * The last prime has no successor in the list, so it reuses the previous gap.
 */
export function primeGaps(primes: Uint32Array): Float32Array {
  const gaps = new Float32Array(primes.length)
  for (let i = 0; i < primes.length - 1; i++) gaps[i] = primes[i + 1] - primes[i]
  if (primes.length > 1) gaps[primes.length - 1] = gaps[primes.length - 2]
  return gaps
}

/**
 * Maps prime gaps to [0, 1] for coloring. Gaps grow slowly on average (~ln n),
 * so a log scale keeps twin primes (gap 2) distinct from the long tail.
 */
export function normalizeGaps(gaps: Float32Array): Float32Array {
  const out = new Float32Array(gaps.length)
  let max = 2
  for (let i = 0; i < gaps.length; i++) if (gaps[i] > max) max = gaps[i]
  const logMin = Math.log(2)
  const range = Math.log(max) - logMin || 1
  for (let i = 0; i < gaps.length; i++) {
    out[i] = Math.max(0, (Math.log(Math.max(gaps[i], 1)) - logMin) / range)
  }
  return out
}
