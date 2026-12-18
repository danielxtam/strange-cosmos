/**
 * Small seeded pseudo-random generator (mulberry32). Visualizations built from
 * random samples use it so the same parameters always give the same picture:
 * no shimmer while dragging unrelated sliders, and share links reproduce exactly.
 */
export function seededRandom(seed: number): () => number {
  let a = (Math.floor(seed) ^ 0x9e3779b9) >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
