import type { Visualization } from '../core/types'
import { lorenz } from './lorenz'
import { aizawa } from './aizawa'
import { thomas } from './thomas'
import { halvorsen } from './halvorsen'

/** Registry of all visualizations. Add a file, add it here — the GUI picks it up automatically. */
export const visualizations: Visualization[] = [lorenz, aizawa, thomas, halvorsen]

export const getVisualization = (id: string | null | undefined): Visualization =>
  visualizations.find((v) => v.id === id) ?? visualizations[0]
