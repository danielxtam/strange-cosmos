import { num, type Visualization } from '../../core/types'

const DEG = Math.PI / 180

export const hopfFibration: Visualization = {
  id: 'hopf',
  name: 'Hopf Fibration',
  description:
    'Heinz Hopf showed in 1931 that the 3-sphere (a sphere in 4D) can be split entirely into circles, one for each point on an ordinary sphere, with every pair of circles linked once. Pick a ring of points on that ordinary sphere and their circles weave together into a torus. Several rings give nested tori. Rotating through 4D makes the whole structure turn inside out.',
  colorBy: 'latitude',
  pointSize: 22.5,
  autoplay: true,
  params: {
    latitudes: num(4, 1, 8, 1, 'tori'),
    fibers: num(24, 4, 64, 1, 'circles per torus'),
    resolution: num(240, 60, 600, 10, 'points per circle'),
    spread: num(0.7, 0.05, 0.95, 0.01, 'latitude spread'),
    // Note: an XW rotation would do nothing visible here, since it just slides every circle along itself.
    zw: { ...num(0, 0, 360, 0.5, 'rotate ZW (°)'), animate: { speed: 12, mode: 'wrap' } },
  },
  generate({ latitudes, fibers, resolution, spread, zw }) {
    const L = Math.round(latitudes)
    const F = Math.round(fibers)
    const M = Math.round(resolution)
    const positions = new Float32Array(L * F * M * 3)
    const scalars = new Float32Array(L * F * M)
    const cr = Math.cos(zw * DEG)
    const sr = Math.sin(zw * DEG)
    let k = 0

    for (let li = 0; li < L; li++) {
      // Polar angle of this ring on the base sphere, spread symmetrically around the equator.
      const f = L === 1 ? 0.5 : li / (L - 1)
      const polar = Math.PI / 2 + (f - 0.5) * spread * Math.PI
      const c = Math.cos(polar)
      const ringRadius = Math.sin(polar)
      const norm = 1 / Math.sqrt(2 * (1 + c))

      for (let fi = 0; fi < F; fi++) {
        const lon = (2 * Math.PI * fi) / F
        const a = ringRadius * Math.cos(lon)
        const b = ringRadius * Math.sin(lon)

        for (let m = 0; m < M; m++) {
          const t = (2 * Math.PI * m) / M
          const ct = Math.cos(t)
          const st = Math.sin(t)
          // The fiber over base point (a, b, c): a great circle on the unit 3-sphere.
          const x1 = norm * (1 + c) * ct
          const x2 = norm * (a * st - b * ct)
          let x3 = norm * (a * ct + b * st)
          let x4 = norm * (1 + c) * st
          // Rotate in the ZW plane.
          const r3 = x3 * cr - x4 * sr
          x4 = x3 * sr + x4 * cr
          x3 = r3
          // Stereographic projection from the pole (0, 0, 0, 1). Clamp near the pole,
          // where points fly off toward infinity.
          const s = 1 / Math.max(1 - x4, 0.03)
          positions[k * 3] = x1 * s
          positions[k * 3 + 1] = x2 * s
          positions[k * 3 + 2] = x3 * s
          scalars[k] = f
          k++
        }
      }
    }

    return { positions, scalars, extent: 3.5 }
  },
}
