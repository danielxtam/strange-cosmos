import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'

/**
 * Owns the renderer, scene, camera, controls and the animation loop.
 * Knows nothing about math — visualizations just add objects to `scene`.
 */
export class Stage {
  readonly scene = new THREE.Scene()
  readonly camera: THREE.PerspectiveCamera
  readonly renderer: THREE.WebGLRenderer
  readonly controls: OrbitControls

  private readonly timer = new THREE.Timer()
  private readonly frameCallbacks: Array<(dt: number, elapsed: number) => void> = []

  constructor(private readonly canvas: HTMLCanvasElement) {
    this.camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 200)
    this.camera.position.set(7, 3, 9)

    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true })
    this.renderer.setClearColor('#05060a')

    this.controls = new OrbitControls(this.camera, canvas)
    this.controls.enableDamping = true
    this.controls.autoRotate = true
    this.controls.autoRotateSpeed = 0.6
    this.controls.minDistance = 1.5
    this.controls.maxDistance = 40

    this.resize()
    window.addEventListener('resize', () => this.resize())
  }

  /** Current device pixel ratio, capped at 2 — beyond that costs fill-rate for little gain. */
  get pixelRatio(): number {
    return Math.min(window.devicePixelRatio, 2)
  }

  onFrame(callback: (dt: number, elapsed: number) => void): void {
    this.frameCallbacks.push(callback)
  }

  start(): void {
    this.renderer.setAnimationLoop((time) => {
      this.timer.update(time)
      const dt = this.timer.getDelta()
      const elapsed = this.timer.getElapsed()
      for (const cb of this.frameCallbacks) cb(dt, elapsed)
      this.controls.update(dt)
      this.renderer.render(this.scene, this.camera)
    })
  }

  /** Renders a fresh frame and returns it as a PNG data URL. */
  screenshot(): string {
    this.renderer.render(this.scene, this.camera)
    return this.canvas.toDataURL('image/png')
  }

  private resize(): void {
    this.camera.aspect = window.innerWidth / window.innerHeight
    this.camera.updateProjectionMatrix()
    this.renderer.setPixelRatio(this.pixelRatio)
    this.renderer.setSize(window.innerWidth, window.innerHeight)
  }
}
