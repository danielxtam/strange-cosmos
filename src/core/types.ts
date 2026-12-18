/**
 * The plugin contract. Every visualization (attractor, prime spiral, ...) is a
 * plain object that declares its parameters and turns parameter values into
 * a point cloud. The core handles rendering, GUI, camera and URL state.
 */

export interface NumberParam {
  type: 'number'
  label?: string
  value: number
  min: number
  max: number
  step: number
}

// Room to grow: booleans, selects, colors, ...
export type ParamDef = NumberParam

export type ParamSchema = Record<string, ParamDef>
export type ParamValues = Record<string, number>

export interface PointCloud {
  /** xyz triplets. Any scale — the core centers and normalizes it. */
  positions: Float32Array
  /**
   * Optional per-point value in [0, 1] used for coloring
   * (e.g. speed along a trajectory, or prime density).
   */
  scalars?: Float32Array
}

export interface Visualization {
  /** Must be unique across all categories — it's what the share URL stores. */
  id: string
  name: string
  description: string
  /** What the color gradient represents, e.g. 'speed' or 'prime gap'. */
  colorBy: string
  /** Suggested point size, applied when the visualization is selected. Defaults to 20. */
  pointSize?: number
  params: ParamSchema
  generate(values: ParamValues): PointCloud
}

/** A group of related visualizations, shown as its own entry in the category dropdown. */
export interface Category {
  id: string
  name: string
  visualizations: Visualization[]
}

export function defaultValues(schema: ParamSchema): ParamValues {
  const values: ParamValues = {}
  for (const [key, def] of Object.entries(schema)) values[key] = def.value
  return values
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
