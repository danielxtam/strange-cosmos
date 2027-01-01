import { num, type NumberParam, type ParamSchema, type ParamValues, type Visualization } from '../../core/types'
import { integrateRK4, normalizeRobust, type Derivative } from '../../math/ode'

interface AttractorConfig {
  id: string
  name: string
  description: string
  /** The system's own coefficients (sigma, rho, ...). */
  coefficients: ParamSchema
  /** Builds the derivative function from the current coefficient values. */
  system: (p: ParamValues) => Derivative
  start: [number, number, number]
  dt: NumberParam
  steps?: NumberParam
  warmup?: number
}

/**
 * Turns an ODE definition into a Visualization. Each attractor file only has to
 * describe its equations and defaults; integration, coloring and the shared
 * dt/steps controls live here.
 */
export function defineAttractor(config: AttractorConfig): Visualization {
  const params: ParamSchema = {
    ...config.coefficients,
    dt: { label: 'time step', ...config.dt },
    // Slider tops out at 300k (≈30 ms to compute); up to 1M can be typed in.
    steps: config.steps ?? { ...num(100_000, 10_000, 1_000_000, 10_000, 'points'), sliderMax: 300_000 },
  }

  return {
    id: config.id,
    name: config.name,
    description: config.description,
    colorBy: 'speed',
    params,
    generate(values) {
      const steps = Math.round(values.steps)
      const trajectory = integrateRK4(config.system(values), {
        start: config.start,
        dt: values.dt,
        steps,
        warmup: config.warmup ?? 1_000,
      })
      return {
        positions: trajectory.positions,
        scalars: normalizeRobust(trajectory.speeds),
        notice:
          trajectory.count < steps
            ? 'With these settings the point flies off to infinity, so there is no full picture to draw. Try values closer to the defaults.'
            : undefined,
      }
    },
  }
}
