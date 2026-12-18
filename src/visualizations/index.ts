import type { Category, Visualization } from '../core/types'
import { lorenz } from './attractors/lorenz'
import { aizawa } from './attractors/aizawa'
import { thomas } from './attractors/thomas'
import { halvorsen } from './attractors/halvorsen'
import { sacksSpiral } from './primes/sacks'
import { ulamSpiral } from './primes/ulam'
import { sphericalPrimes } from './primes/spherical'
import { tesseract } from './dimensions/tesseract'
import { waveInterference } from './waves/interference'

/**
 * Registry of all visualizations, grouped by category.
 * Add a file, add it to a category here, and the GUI picks it up automatically.
 */
export const categories: Category[] = [
  {
    id: 'attractors',
    name: 'Strange Attractors',
    visualizations: [lorenz, aizawa, thomas, halvorsen],
  },
  {
    id: 'primes',
    name: 'Prime Numbers',
    visualizations: [sacksSpiral, ulamSpiral, sphericalPrimes],
  },
  {
    id: 'dimensions',
    name: 'Higher Dimensions',
    visualizations: [tesseract],
  },
  {
    id: 'waves',
    name: 'Waves',
    visualizations: [waveInterference],
  },
]

export const visualizations: Visualization[] = categories.flatMap((c) => c.visualizations)

// Share URLs store only the visualization id, so ids must be unique across categories.
const seen = new Set<string>()
for (const v of visualizations) {
  if (seen.has(v.id)) throw new Error(`Duplicate visualization id: "${v.id}"`)
  seen.add(v.id)
}

export const getVisualization = (id: string | null | undefined): Visualization =>
  visualizations.find((v) => v.id === id) ?? visualizations[0]

export const categoryOf = (viz: Visualization): Category =>
  categories.find((c) => c.visualizations.includes(viz)) ?? categories[0]
