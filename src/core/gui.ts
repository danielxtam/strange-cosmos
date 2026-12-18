import type GUI from 'lil-gui'
import type { ParamSchema, ParamValues } from './types'

/**
 * Builds lil-gui controls for a visualization's parameter schema inside `folder`.
 * `values` is mutated in place by lil-gui; `onChange` fires after every edit.
 */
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
          .add(values, key, def.min, def.max, def.step)
          .name(def.label ?? key)
          .onChange(onChange)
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
