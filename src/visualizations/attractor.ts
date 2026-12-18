import type { NumberParam, ParamSchema, ParamValues, Visualization } from '../core/types'
import { integrateRK4, normalizeRobust, type Derivative } from '../math/ode'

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
    steps: config.steps ?? { type: 'number', label: 'points', value: 150_000, min: 10_000, max: 600_000, step: 10_000 },
  }

  return {
    id: config.id,
    name: config.name,
    description: config.description,
    params,
    generate(values) {
      const trajectory = integrateRK4(config.system(values), {
        start: config.start,
        dt: values.dt,
        steps: Math.round(values.steps),
        warmup: config.warmup ?? 1_000,
      })
      return {
        positions: trajectory.positions,
        scalars: normalizeRobust(trajectory.speeds),
      }
    },
  }
}

/** Shorthand for a numeric parameter. */
export const num = (value: number, min: number, max: number, step: number, label?: string): NumberParam => ({
  type: 'number',
  value,
  min,
  max,
  step,
  label,
})
