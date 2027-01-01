import { num, select, type Visualization } from '../../core/types'
import { seededRandom } from '../../math/random'

/** Orbitals offered in the dropdown: quantum numbers (n, l, m) with chemistry-style labels. */
const ORBITALS: Array<{ label: string; n: number; l: number; m: number }> = [
  { label: '1s', n: 1, l: 0, m: 0 },
  { label: '2s', n: 2, l: 0, m: 0 },
  { label: '2p (z)', n: 2, l: 1, m: 0 },
  { label: '3s', n: 3, l: 0, m: 0 },
  { label: '3p (z)', n: 3, l: 1, m: 0 },
  { label: '3d (z²)', n: 3, l: 2, m: 0 },
  { label: '3d (xz)', n: 3, l: 2, m: 1 },
  { label: '3d (xy)', n: 3, l: 2, m: -2 },
  { label: '4p (z)', n: 4, l: 1, m: 0 },
  { label: '4d (z²)', n: 4, l: 2, m: 0 },
  { label: '4f (z³)', n: 4, l: 3, m: 0 },
  { label: '4f (xyz)', n: 4, l: 3, m: -2 },
  { label: '4f (x(x²−3y²))', n: 4, l: 3, m: 3 },
  { label: '5d (z²)', n: 5, l: 2, m: 0 },
  { label: '5f (z³)', n: 5, l: 3, m: 0 },
  { label: '5g (z⁴)', n: 5, l: 4, m: 0 },
  { label: '6g (z⁴)', n: 6, l: 4, m: 0 },
  { label: '6h (xz⁴)', n: 6, l: 5, m: 1 },
]

/** Generalized Laguerre polynomial L_k^(alpha)(x), by the standard three-term recurrence. */
function laguerre(k: number, alpha: number, x: number): number {
  if (k === 0) return 1
  let prev = 1
  let curr = 1 + alpha - x
  for (let i = 1; i < k; i++) {
    const next = ((2 * i + 1 + alpha - x) * curr - (i + alpha) * prev) / (i + 1)
    prev = curr
    curr = next
  }
  return curr
}

/** Associated Legendre P_l^m(x) for m ≥ 0 (unnormalized; constant factors don't affect sampling). */
function legendre(l: number, m: number, x: number): number {
  let pmm = 1
  const s = Math.sqrt(Math.max(0, 1 - x * x))
  for (let i = 1; i <= m; i++) pmm *= -(2 * i - 1) * s
  if (l === m) return pmm
  let pm1 = x * (2 * m + 1) * pmm
  if (l === m + 1) return pm1
  let pll = 0
  for (let ll = m + 2; ll <= l; ll++) {
    pll = (x * (2 * ll - 1) * pm1 - (ll + m - 1) * pmm) / (ll - m)
    pmm = pm1
    pm1 = pll
  }
  return pll
}

/** Radial part R_nl(r), in units of the Bohr radius, up to a constant factor. */
const radial = (n: number, l: number, r: number) => {
  const rho = (2 * r) / n
  return rho ** l * Math.exp(-rho / 2) * laguerre(n - l - 1, 2 * l + 1, rho)
}

/** Real spherical harmonic (unnormalized): cos(mφ) for m > 0, sin(|m|φ) for m < 0. */
const angular = (l: number, m: number, cosTheta: number, phi: number) => {
  const p = legendre(l, Math.abs(m), cosTheta)
  if (m > 0) return p * Math.cos(m * phi)
  if (m < 0) return p * Math.sin(-m * phi)
  return p
}

export const hydrogenOrbitals: Visualization = {
  id: 'hydrogen',
  name: 'Hydrogen Orbitals',
  description:
    'In 1926, Erwin Schrödinger described the electron as a wave, and Max Born realized that the wave gives the odds of finding it in each place. Every point here is one possible position, so dense areas are the likeliest. The two colors mark where the wave is positive or negative.',
  colorBy: 'wavefunction sign',
  colorLabels: ['negative wave', 'positive wave'],
  pointSize: 12,
  opacity: 0.55, // very dense: keep it from washing out
  params: {
    orbital: select(
      ORBITALS.map((o) => o.label),
      5,
      'orbital',
    ),
    points: num(120_000, 10_000, 400_000, 5_000, 'samples'),
    seed: num(1, 1, 999, 1, 'random seed'),
  },
  generate({ orbital, points, seed }) {
    const { n, l, m } = ORBITALS[Math.min(ORBITALS.length - 1, Math.max(0, Math.round(orbital)))]
    const random = seededRandom(seed)
    const count = Math.round(points)

    // |ψ|² = R(r)² · Y(θ, φ)², which separates. So sample the distance and direction independently.

    // 1. Distance: tabulate the radial probability r²R² and invert its cumulative distribution.
    const rMax = 3 * n * n + 10
    const bins = 4000
    const cdf = new Float64Array(bins + 1)
    for (let i = 1; i <= bins; i++) {
      const r = ((i - 0.5) / bins) * rMax
      const R = radial(n, l, r)
      cdf[i] = cdf[i - 1] + r * r * R * R
    }
    const total = cdf[bins]
    const sampleRadius = () => {
      const target = random() * total
      let lo = 0
      let hi = bins
      while (hi - lo > 1) {
        const mid = (lo + hi) >> 1
        if (cdf[mid] < target) lo = mid
        else hi = mid
      }
      const span = cdf[hi] - cdf[lo] || 1
      return ((lo + (target - cdf[lo]) / span) / bins) * rMax
    }

    // 2. Direction: uniform on the sphere, kept in proportion to Y².
    let yMax = 0
    for (let i = 0; i < 4000; i++) {
      const y = angular(l, m, random() * 2 - 1, random() * 2 * Math.PI)
      yMax = Math.max(yMax, y * y)
    }
    yMax *= 1.1 // headroom: the probe above may slightly miss the true peak

    const positions = new Float32Array(count * 3)
    const scalars = new Float32Array(count)
    for (let i = 0; i < count; i++) {
      let cosTheta = 0
      let phi = 0
      let y = 0
      do {
        cosTheta = random() * 2 - 1
        phi = random() * 2 * Math.PI
        y = angular(l, m, cosTheta, phi)
      } while (random() * yMax > y * y)

      const r = sampleRadius()
      const sinTheta = Math.sqrt(1 - cosTheta * cosTheta)
      positions[i * 3] = r * sinTheta * Math.cos(phi)
      positions[i * 3 + 1] = r * sinTheta * Math.sin(phi)
      positions[i * 3 + 2] = r * cosTheta
      // Sign of ψ = sign of R(r)·Y: radial nodes flip it too (as in 2s, 3p, …).
      scalars[i] = radial(n, l, r) * y >= 0 ? 1 : 0
    }

    // Fixed scale per orbital: the radius that contains 99% of the probability.
    let r99 = rMax
    for (let i = 1; i <= bins; i++) {
      if (cdf[i] >= 0.99 * total) {
        r99 = (i / bins) * rMax
        break
      }
    }
    return { positions, scalars, extent: r99 }
  },
}
