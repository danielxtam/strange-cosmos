/**
 * The plugin contract. Every visualization (attractor, prime spiral, ...) is a
 * plain object that declares its parameters and turns parameter values into
 * a point cloud. The core handles rendering, GUI, camera and URL state.
 */

export interface AnimateSpec {
  /** Units per second at speed ×1 (degrees per second for an angle). */
  speed: number
  /** `wrap` loops max → min (angles, phases); `bounce` ping-pongs between the bounds. */
  mode: 'wrap' | 'bounce'
  /** Optional narrower range to animate within. Defaults to the parameter's min/max. */
  min?: number
  max?: number
}

export interface NumberParam {
  type: 'number'
  label?: string
  value: number
  min: number
  /** Hard upper limit, including values typed into the number box (and share links). */
  max: number
  /**
   * Optional lower end for the slider only. The slider stops here so it can't be dragged
   * to an expensive value by accident; typing a number can still go up to `max`.
   */
  sliderMax?: number
  step: number
  /** If set, this parameter advances on its own while the ▶ animate toggle is on. */
  animate?: AnimateSpec
}

/** A named choice, shown as a dropdown. The stored value is the option's index. */
export interface SelectParam {
  type: 'select'
  label?: string
  /** Index into `options`. */
  value: number
  options: string[]
}

export type ParamDef = NumberParam | SelectParam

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
  /**
   * Optional fixed half-size of the scene, in the visualization's own units.
   * When set, the cloud is NOT re-centered or auto-fitted: the origin stays at
   * the center and `extent` maps to the standard screen size. Use it when the
   * shape should keep a stable scale while parameters change (e.g. rotations).
   */
  extent?: number
  /** Optional message shown on screen, e.g. when the parameters have no sensible picture. */
  notice?: string
}

export interface Visualization {
  /** Must be unique across all categories — it's what the share URL stores. */
  id: string
  name: string
  description: string
  /** What the color gradient represents, e.g. 'speed' or 'prime gap'. */
  colorBy: string
  /**
   * Optional names for the [low, high] color controls, for when "low/high <colorBy>" reads
   * oddly because the colors mark categories or positions rather than an amount.
   */
  colorLabels?: [low: string, high: string]
  /** Suggested point size, applied when the visualization is selected. Defaults to 25. */
  pointSize?: number
  /** Suggested opacity, applied when the visualization is selected. Defaults to 0.7. Lower it for very dense clouds. */
  opacity?: number
  /** Start with ▶ animate switched on. Only meaningful if some parameter has `animate`. */
  autoplay?: boolean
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

/** Shorthand for a dropdown parameter; `value` is the index of the default option. */
export const select = (options: string[], value = 0, label?: string): SelectParam => ({
  type: 'select',
  options,
  value,
  label,
})

/** Shorthand for a numeric parameter. */
export const num = (value: number, min: number, max: number, step: number, label?: string): NumberParam => ({
  type: 'number',
  value,
  min,
  max,
  step,
  label,
})
