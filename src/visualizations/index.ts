import type { Category, Visualization } from '../core/types'
import { lorenz } from './attractors/lorenz'
import { aizawa } from './attractors/aizawa'
import { thomas } from './attractors/thomas'
import { halvorsen } from './attractors/halvorsen'
import { rossler } from './attractors/rossler'
import { chen } from './attractors/chen'
import { dadras } from './attractors/dadras'
import { fourWing } from './attractors/fourWing'
import { rabinovichFabrikant } from './attractors/rabinovichFabrikant'
import { sprott } from './attractors/sprott'
import { sacksSpiral } from './primes/sacks'
import { ulamSpiral } from './primes/ulam'
import { sphericalPrimes } from './primes/spherical'
import { gaussianPrimes } from './primes/gaussian'
import { primeGapLandscape } from './primes/gapLandscape'
import { tesseract } from './dimensions/tesseract'
import { polytopes } from './dimensions/polytopes'
import { hopfFibration } from './dimensions/hopf'
import { waveInterference } from './waves/interference'
import { chladni } from './waves/chladni'
import { lissajous } from './waves/lissajous'
import { hydrogenOrbitals } from './quantum/hydrogen'
import { collatzTree } from './sequences/collatz'
import { phyllotaxis } from './sequences/phyllotaxis'
import { chaosGame } from './fractals/chaosGame'
import { barnsleyFern } from './fractals/fern'
import { torusKnot } from './surfaces/torusKnot'
import { kleinBottle } from './surfaces/klein'
import { boysSurface } from './surfaces/boy'
import { mobiusStrip } from './surfaces/mobius'

/**
 * Registry of all visualizations, grouped by category.
 * Add a file, add it to a category here, and the GUI picks it up automatically.
 */
export const categories: Category[] = [
  {
    id: 'attractors',
    name: 'Strange Attractors',
    visualizations: [lorenz, aizawa, thomas, halvorsen, rossler, chen, dadras, fourWing, rabinovichFabrikant, sprott],
  },
  {
    id: 'primes',
    name: 'Prime Numbers',
    visualizations: [sacksSpiral, ulamSpiral, sphericalPrimes, gaussianPrimes, primeGapLandscape],
  },
  {
    id: 'dimensions',
    name: 'Higher Dimensions',
    visualizations: [tesseract, polytopes, hopfFibration],
  },
  {
    id: 'waves',
    name: 'Waves',
    visualizations: [waveInterference, chladni, lissajous],
  },
  {
    id: 'quantum',
    name: 'Quantum',
    visualizations: [hydrogenOrbitals],
  },
  {
    id: 'sequences',
    name: 'Number Sequences',
    visualizations: [collatzTree, phyllotaxis],
  },
  {
    id: 'fractals',
    name: 'Fractals',
    visualizations: [chaosGame, barnsleyFern],
  },
  {
    id: 'surfaces',
    name: 'Surfaces & Knots',
    visualizations: [torusKnot, kleinBottle, boysSurface, mobiusStrip],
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
