import { num, type Visualization } from '../../core/types'
import { primeGaps, primesUpTo } from '../../math/primes'

export const primeGapLandscape: Visualization = {
  id: 'prime-gap-landscape',
  name: 'Prime Gap Landscape',
  description:
    'How common each gap between consecutive primes is, and how that shifts further along the number line. One axis walks through the primes in blocks, the other is gap size (2, 4, 6, …), and height is how often that gap appears in the block. Gap 6 overtakes 2 and 4 early, and the whole range slowly spreads toward larger gaps.',
  colorBy: 'frequency',
  pointSize: 16,
  params: {
    limit: num(2_000_000, 50_000, 10_000_000, 50_000, 'up to n'),
    blocks: num(120, 20, 300, 1, 'blocks along n'),
    maxGap: num(60, 10, 120, 2, 'largest gap shown'),
    detail: num(4, 1, 8, 1, 'smoothing detail'),
    height: num(1, 0.1, 3, 0.01, 'height'),
  },
  generate({ limit, blocks, maxGap, detail, height }) {
    const primes = primesUpTo(limit)
    const gaps = primeGaps(primes)
    const B = Math.round(blocks)
    const G = Math.floor(maxGap / 2) // gap columns: 2, 4, …, maxGap (all gaps after 2→3 are even)
    const sub = Math.round(detail)

    // Histogram: share of each even gap within each block of consecutive primes.
    // Skip the first gap (2 → 3 = 1), the only odd one.
    const freq = new Float32Array(B * G)
    const total = gaps.length - 1
    for (let i = 1; i < gaps.length; i++) {
      const block = Math.min(B - 1, Math.floor(((i - 1) / total) * B))
      const col = gaps[i] / 2 - 1
      if (col < G) freq[block * G + col]++
    }
    // Normalize each block to proportions, then scale so the tallest peak is 1.
    let peak = 0
    for (let b = 0; b < B; b++) {
      let sum = 0
      for (let g = 0; g < G; g++) sum += freq[b * G + g]
      for (let g = 0; g < G; g++) {
        freq[b * G + g] = sum > 0 ? freq[b * G + g] / sum : 0
        peak = Math.max(peak, freq[b * G + g])
      }
    }
    if (peak > 0) for (let i = 0; i < freq.length; i++) freq[i] /= peak

    // Bilinearly interpolate the histogram into a denser grid of points, so it reads as a surface.
    const nx = (B - 1) * sub + 1
    const ny = (G - 1) * sub + 1
    const positions = new Float32Array(nx * ny * 3)
    const scalars = new Float32Array(nx * ny)
    const sample = (b: number, g: number) => freq[b * G + g]
    // Lay the grid out on a square footprint, with height proportional to it.
    const width = 10
    let k = 0
    for (let ix = 0; ix < nx; ix++) {
      const fb = ix / sub
      const b0 = Math.min(Math.floor(fb), B - 2)
      const tb = fb - b0
      for (let iy = 0; iy < ny; iy++) {
        const fg = iy / sub
        const g0 = Math.min(Math.floor(fg), Math.max(G - 2, 0))
        const tg = G > 1 ? fg - g0 : 0
        const b1 = Math.min(b0 + 1, B - 1)
        const g1 = Math.min(g0 + 1, G - 1)
        const v =
          sample(b0, g0) * (1 - tb) * (1 - tg) +
          sample(b1, g0) * tb * (1 - tg) +
          sample(b0, g1) * (1 - tb) * tg +
          sample(b1, g1) * tb * tg
        positions[k * 3] = (ix / Math.max(nx - 1, 1) - 0.5) * width
        positions[k * 3 + 1] = (iy / Math.max(ny - 1, 1) - 0.5) * width
        positions[k * 3 + 2] = v * height * width * 0.4
        scalars[k] = v
        k++
      }
    }
    // Fixed scale so the height slider changes the height rather than being auto-fitted away.
    return { positions, scalars, extent: width * 0.6 }
  },
}
