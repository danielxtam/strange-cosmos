import type GUI from 'lil-gui'
import type { Controller } from 'lil-gui'
import type { ParamSchema, ParamValues } from './types'

/**
 * lil-gui clamps every value to the slider's range. For parameters with a `sliderMax`, widen
 * that clamp to the hard `max` only while the number box has keyboard focus (typing, or arrow
 * keys in the box). Slider drags keep the slider's range — including drags that overshoot the
 * slider's right edge, which lil-gui also resolves through this clamp.
 * (`_clamp` and `_inputFocused` are lil-gui internals, pinned at 0.21. If they ever disappear
 * this quietly does nothing, and typing is simply limited to the slider range.)
 */
function allowTypingBeyondSlider(controller: Controller, min: number, sliderMax: number, max: number): void {
  const c = controller as unknown as { _clamp?: (value: number) => number; _inputFocused?: boolean }
  if (typeof c._clamp !== 'function') return
  c._clamp = (value) => Math.min(c._inputFocused ? max : sliderMax, Math.max(min, value))
}

export function buildParamControls(
  folder: GUI,
  schema: ParamSchema,
  values: ParamValues,
  onChange: () => void,
): void {
  for (const [key, def] of Object.entries(schema)) {
    switch (def.type) {
      case 'number': {
        const controller = folder
          .add(values, key, def.min, def.sliderMax ?? def.max, def.step)
          .name(def.label ?? key)
          .onChange(onChange)
        if (def.sliderMax !== undefined) allowTypingBeyondSlider(controller, def.min, def.sliderMax, def.max)
        // Animated values change without user input; listen() keeps the slider in sync.
        if (def.animate) controller.listen()
        break
      }
      case 'select':
        folder
          .add(values, key, Object.fromEntries(def.options.map((option, i) => [option, i])))
          .name(def.label ?? key)
          .onChange(onChange)
        break
    }
  }
}

/** Remove every controller and sub-folder from a folder, keeping the folder itself. */
export function clearFolder(folder: GUI): void {
  for (const c of [...folder.controllers]) c.destroy()
  for (const f of [...folder.folders]) f.destroy()
}
