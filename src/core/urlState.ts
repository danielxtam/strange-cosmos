import type { ParamSchema, ParamValues } from './types'

/**
 * Keeps the current visualization + parameters in the URL hash, e.g.
 *   #viz=lorenz&sigma=10&rho=28&beta=2.67
 * so any configuration can be shared as a link.
 */

export function readUrlState(): { vizId: string | null; values: Partial<ParamValues> } {
  const params = new URLSearchParams(window.location.hash.slice(1))
  const values: Partial<ParamValues> = {}
  for (const [key, raw] of params) {
    // A blank value ("sigma=") means "use the default"; Number('') would read it as 0.
    if (key === 'viz' || raw.trim() === '') continue
    const n = Number(raw)
    if (Number.isFinite(n)) values[key] = n
  }
  return { vizId: params.get('viz'), values }
}

/** Merge URL values over defaults, clamped to each parameter's range. Unknown keys are ignored. */
export function applyUrlValues(schema: ParamSchema, defaults: ParamValues, urlValues: Partial<ParamValues>): ParamValues {
  const values = { ...defaults }
  for (const [key, def] of Object.entries(schema)) {
    const v = urlValues[key]
    if (v === undefined) continue
    values[key] =
      def.type === 'select'
        ? Math.min(def.options.length - 1, Math.max(0, Math.round(v)))
        : Math.min(def.max, Math.max(def.min, v))
  }
  return values
}

export function writeUrlState(vizId: string, schema: ParamSchema, values: ParamValues): void {
  const params = new URLSearchParams({ viz: vizId })
  for (const [key, def] of Object.entries(schema)) {
    // Only animated values are rounded (they pick up long decimals every frame). Everything else is
    // stored exactly: in a chaotic system even rounding 2.6667 to 2.67 draws a different picture.
    const animated = def.type === 'number' && def.animate !== undefined
    params.set(key, String(animated ? roundToStep(values[key], def.step) : values[key]))
  }
  // replaceState: don't spam the back button with every slider tick.
  history.replaceState(null, '', `#${params.toString()}`)
}

function roundToStep(value: number, step: number): number {
  const decimals = Math.max(0, -Math.floor(Math.log10(step)))
  return Number(value.toFixed(decimals))
}
