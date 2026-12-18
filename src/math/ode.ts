/** Right-hand side of a 3D ODE: writes (dx, dy, dz) for point (x, y, z) into `out`. */
export type Derivative = (x: number, y: number, z: number, out: Float64Array) => void

export interface IntegrateOptions {
  start: [number, number, number]
  dt: number
  steps: number
  /** Steps to simulate (and discard) before recording, so the path settles onto the attractor. */
  warmup?: number
}

export interface Trajectory {
  positions: Float32Array
  /** Speed |v| at each recorded point (raw, unnormalized). */
  speeds: Float32Array
  /** Number of points actually recorded (less than `steps` if the system diverged). */
  count: number
}

/**
 * Classic 4th-order Runge–Kutta integration of a 3D system.
 * Allocation-free inner loop so it can handle hundreds of thousands of steps per frame.
 */
export function integrateRK4(f: Derivative, opts: IntegrateOptions): Trajectory {
  const { dt, steps, warmup = 0 } = opts
  let [x, y, z] = opts.start

  const k1 = new Float64Array(3)
  const k2 = new Float64Array(3)
  const k3 = new Float64Array(3)
  const k4 = new Float64Array(3)

  const positions = new Float32Array(steps * 3)
  const speeds = new Float32Array(steps)
  const h = dt / 2
  let count = 0

  for (let i = 0; i < warmup + steps; i++) {
    f(x, y, z, k1)
    f(x + h * k1[0], y + h * k1[1], z + h * k1[2], k2)
    f(x + h * k2[0], y + h * k2[1], z + h * k2[2], k3)
    f(x + dt * k3[0], y + dt * k3[1], z + dt * k3[2], k4)

    x += (dt / 6) * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0])
    y += (dt / 6) * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1])
    z += (dt / 6) * (k1[2] + 2 * k2[2] + 2 * k3[2] + k4[2])

    // Bail out if the system blew up (bad parameter combos are part of the fun).
    if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(z) || Math.abs(x) > 1e6) break

    if (i >= warmup) {
      positions[count * 3] = x
      positions[count * 3 + 1] = y
      positions[count * 3 + 2] = z
      speeds[count] = Math.hypot(k1[0], k1[1], k1[2])
      count++
    }
  }

  return {
    positions: count === steps ? positions : positions.slice(0, count * 3),
    speeds: count === steps ? speeds : speeds.slice(0, count),
    count,
  }
}

/** Map values to [0, 1] using robust percentiles so outliers don't wash out the gradient. */
export function normalizeRobust(values: Float32Array, lowPct = 0.02, highPct = 0.98): Float32Array {
  const out = new Float32Array(values.length)
  if (values.length === 0) return out
  const sorted = Float32Array.from(values).sort()
  const lo = sorted[Math.floor(lowPct * (sorted.length - 1))]
  const hi = sorted[Math.floor(highPct * (sorted.length - 1))]
  const range = hi - lo || 1
  for (let i = 0; i < values.length; i++) {
    out[i] = Math.min(1, Math.max(0, (values[i] - lo) / range))
  }
  return out
}
