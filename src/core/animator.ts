import type { ParamSchema, ParamValues } from './types'

/** Longest time step we'll apply in one frame, so returning to a background tab doesn't jump. */
const MAX_DT = 0.1

/**
 * Advances a visualization's animatable parameters over time.
 * `wrap` parameters loop (e.g. angles 0→360→0); `bounce` parameters
 * ping-pong between their animation bounds.
 */
export class ParamAnimator {
  /** Current direction (+1 / -1) of each bouncing parameter. */
  private directions = new Map<string, number>()

  /** Forget bounce directions, e.g. when switching visualization. */
  reset(): void {
    this.directions.clear()
  }

  /**
   * Mutates `values` in place. Returns true if any value changed
   * (false when the schema has nothing to animate or speed is 0).
   */
  step(schema: ParamSchema, values: ParamValues, dt: number, speedMultiplier: number): boolean {
    const time = Math.min(dt, MAX_DT) * speedMultiplier
    if (time <= 0) return false

    let changed = false
    for (const [key, def] of Object.entries(schema)) {
      if (def.type !== 'number' || !def.animate) continue
      const anim = def.animate

      const lo = anim.min ?? def.min
      const hi = anim.max ?? def.max
      const span = hi - lo
      if (span <= 0) continue

      const delta = anim.speed * time
      const v = values[key]

      if (anim.mode === 'wrap') {
        values[key] = lo + ((((v - lo + delta) % span) + span) % span)
      } else {
        let dir = this.directions.get(key) ?? 1
        // The user may have dragged the value outside the animation bounds: pull it back in.
        let next = Math.min(hi, Math.max(lo, v)) + dir * delta
        // Reflect off the ends (loop handles a step larger than the whole span).
        while (next > hi || next < lo) {
          if (next > hi) {
            next = 2 * hi - next
            dir = -1
          } else {
            next = 2 * lo - next
            dir = 1
          }
        }
        this.directions.set(key, dir)
        values[key] = next
      }
      changed = true
    }
    return changed
  }
}

export const hasAnimatableParams = (schema: ParamSchema): boolean =>
  Object.values(schema).some((def) => def.type === 'number' && def.animate !== undefined)
