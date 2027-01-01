import { num, type Visualization } from '../../core/types'

const DEG = Math.PI / 180

export const lissajous: Visualization = {
  id: 'lissajous',
  name: 'Lissajous Curve',
  description:
    'In the 1850s, Jules Lissajous drew curves with light by bouncing it off mirrors on vibrating tuning forks. Here, a point swings back and forth in three directions at once, each at its own steady rate. Because the rates are whole numbers, it always returns to where it began, closing the loop.',
  colorBy: 'position along curve',
  colorLabels: ['start of curve', 'middle of curve'],
  pointSize: 27.5,
  autoplay: true,
  params: {
    a: num(3, 1, 12, 1, 'frequency x'),
    b: num(4, 1, 12, 1, 'frequency y'),
    c: num(5, 1, 12, 1, 'frequency z'),
    phase: { ...num(0, 0, 360, 0.5, 'phase x (°)'), animate: { speed: 20, mode: 'wrap' } },
    phaseZ: num(90, 0, 360, 0.5, 'phase z (°)'),
    points: num(40_000, 2_000, 150_000, 1_000, 'points'),
  },
  generate({ a, b, c, phase, phaseZ, points }) {
    const n = Math.round(points)
    const positions = new Float32Array(n * 3)
    const scalars = new Float32Array(n)
    const dx = phase * DEG
    const dz = phaseZ * DEG
    for (let i = 0; i < n; i++) {
      const f = i / n
      const t = f * 2 * Math.PI
      positions[i * 3] = Math.sin(Math.round(a) * t + dx)
      positions[i * 3 + 1] = Math.sin(Math.round(b) * t)
      positions[i * 3 + 2] = Math.sin(Math.round(c) * t + dz)
      // Fade around the loop and back, so there is no hard color seam where it closes.
      scalars[i] = 1 - Math.abs(2 * f - 1)
    }
    return { positions, scalars, extent: 1.1 }
  },
}
