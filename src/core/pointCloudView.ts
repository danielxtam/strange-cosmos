import * as THREE from 'three'
import type { PointCloud } from './types'

const vertexShader = /* glsl */ `
  uniform float uSize;
  uniform float uPixelRatio;
  attribute float aScalar;
  varying float vScalar;

  void main() {
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mvPosition;
    // Size attenuation: nearer points appear larger.
    gl_PointSize = uSize * uPixelRatio * (1.0 / -mvPosition.z);
    vScalar = aScalar;
  }
`

const fragmentShader = /* glsl */ `
  uniform vec3 uColorLow;
  uniform vec3 uColorHigh;
  uniform float uOpacity;
  varying float vScalar;

  void main() {
    // Soft round sprite instead of a square.
    float d = length(gl_PointCoord - 0.5);
    float alpha = smoothstep(0.5, 0.0, d);
    vec3 color = mix(uColorLow, uColorHigh, vScalar);
    gl_FragColor = vec4(color, alpha * uOpacity);
  }
`

export interface Appearance {
  pointSize: number
  opacity: number
  colorLow: string
  colorHigh: string
}

/** Radius the cloud is scaled to fit, so every visualization frames the same way. */
const FIT_RADIUS = 4

/**
 * A THREE.Points wrapper that accepts any raw PointCloud, normalizes it to a
 * common size, and renders it with an additive glowing shader.
 */
export class PointCloudView {
  readonly points: THREE.Points
  private readonly material: THREE.ShaderMaterial
  private geometry = new THREE.BufferGeometry()
  private _count = 0

  constructor(pixelRatio: number) {
    this.material = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms: {
        uSize: { value: 20 },
        uPixelRatio: { value: pixelRatio },
        uOpacity: { value: 0.6 },
        uColorLow: { value: new THREE.Color() },
        uColorHigh: { value: new THREE.Color() },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
    this.points = new THREE.Points(this.geometry, this.material)
  }

  get count(): number {
    return this._count
  }

  setData(cloud: PointCloud): void {
    const count = cloud.positions.length / 3
    const positions = normalize(cloud.positions, cloud.extent)
    const scalars = cloud.scalars ?? new Float32Array(count).fill(0.5)

    // Same size as before (typical while animating): update the buffers in place
    // instead of allocating a new geometry every frame.
    if (count === this._count && count > 0) {
      const pos = this.geometry.getAttribute('position') as THREE.BufferAttribute
      const sca = this.geometry.getAttribute('aScalar') as THREE.BufferAttribute
      pos.copyArray(positions)
      sca.copyArray(scalars)
      pos.needsUpdate = true
      sca.needsUpdate = true
      // Invalidate the cached bounds so frustum culling uses the new shape, not the first frame's.
      this.geometry.boundingSphere = null
      this.geometry.boundingBox = null
      return
    }

    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    geometry.setAttribute('aScalar', new THREE.BufferAttribute(scalars, 1))

    this.geometry.dispose()
    this.geometry = geometry
    this.points.geometry = geometry
    this._count = count
  }

  /** Show only the first `n` points — used for the "drawing" animation. */
  setVisibleCount(n: number): void {
    this.geometry.setDrawRange(0, Math.min(Math.floor(n), this._count))
  }

  setAppearance(a: Appearance): void {
    const u = this.material.uniforms
    u.uSize.value = a.pointSize
    u.uOpacity.value = a.opacity
    u.uColorLow.value.set(a.colorLow)
    u.uColorHigh.value.set(a.colorHigh)
  }

  setPixelRatio(pixelRatio: number): void {
    this.material.uniforms.uPixelRatio.value = pixelRatio
  }
}

/**
 * Centers the cloud, scales it to FIT_RADIUS, and converts from the math
 * convention (z up) to the Three.js convention (y up): (x, y, z) → (x, z, -y).
 * With a fixed `extent`, skips centering and uses that as the scale reference.
 */
function normalize(src: Float32Array, extent?: number): Float32Array {
  const out = new Float32Array(src.length)
  if (src.length === 0) return out

  if (extent !== undefined && extent > 0) {
    const scale = FIT_RADIUS / extent
    for (let i = 0; i < src.length; i += 3) {
      out[i] = src[i] * scale
      out[i + 1] = src[i + 2] * scale
      out[i + 2] = -src[i + 1] * scale
    }
    return out
  }

  const min = [Infinity, Infinity, Infinity]
  const max = [-Infinity, -Infinity, -Infinity]
  for (let i = 0; i < src.length; i += 3) {
    for (let k = 0; k < 3; k++) {
      const v = src[i + k]
      if (v < min[k]) min[k] = v
      if (v > max[k]) max[k] = v
    }
  }

  const center = [0, 1, 2].map((k) => (min[k] + max[k]) / 2)
  const halfExtent = Math.max(...[0, 1, 2].map((k) => (max[k] - min[k]) / 2)) || 1
  const scale = FIT_RADIUS / halfExtent

  for (let i = 0; i < src.length; i += 3) {
    const x = (src[i] - center[0]) * scale
    const y = (src[i + 1] - center[1]) * scale
    const z = (src[i + 2] - center[2]) * scale
    out[i] = x
    out[i + 1] = z
    out[i + 2] = -y
  }
  return out
}
