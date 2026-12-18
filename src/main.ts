import './style.css'
import GUI from 'lil-gui'
import { Stage } from './core/stage'
import { PointCloudView, type Appearance } from './core/pointCloudView'
import { buildParamControls, clearFolder } from './core/gui'
import { defaultValues, type ParamValues, type Visualization } from './core/types'
import { applyUrlValues, readUrlState, writeUrlState } from './core/urlState'
import { getVisualization, visualizations } from './visualizations'

// ---------------------------------------------------------------------------
// Setup
// ---------------------------------------------------------------------------

const canvas = document.querySelector<HTMLCanvasElement>('canvas.webgl')!
const hudName = document.querySelector<HTMLElement>('.hud-viz')!
const hudDesc = document.querySelector<HTMLElement>('.hud-desc')!

const stage = new Stage(canvas)
const cloud = new PointCloudView(stage.pixelRatio)
stage.scene.add(cloud.points)
window.addEventListener('resize', () => cloud.setPixelRatio(stage.pixelRatio))

const appearance: Appearance & { autoRotate: boolean; rotateSpeed: number; drawSeconds: number } = {
  pointSize: 20,
  opacity: 0.55,
  colorLow: '#3b2bd6',
  colorHigh: '#ff8a4c',
  autoRotate: true,
  rotateSpeed: 0.6,
  drawSeconds: 4,
}

const state = {
  viz: visualizations[0] as Visualization,
  values: {} as ParamValues,
  /** How many points are currently revealed by the draw animation. */
  revealed: 0,
  animatingReveal: false,
}

// ---------------------------------------------------------------------------
// Regeneration — coalesced to at most once per frame while dragging sliders
// ---------------------------------------------------------------------------

let regenQueued = false
function queueRegenerate(): void {
  if (regenQueued) return
  regenQueued = true
  requestAnimationFrame(() => {
    regenQueued = false
    regenerate(false)
  })
}

function regenerate(animate: boolean): void {
  cloud.setData(state.viz.generate(state.values))
  writeUrlState(state.viz.id, state.viz.params, state.values)

  state.animatingReveal = animate && appearance.drawSeconds > 0
  state.revealed = state.animatingReveal ? 0 : cloud.count
  cloud.setVisibleCount(state.revealed)
}

function selectVisualization(viz: Visualization, values?: ParamValues): void {
  state.viz = viz
  state.values = values ?? defaultValues(viz.params)
  hudName.textContent = viz.name
  hudDesc.textContent = viz.description
  rebuildParamFolder()
  regenerate(true)
}

// ---------------------------------------------------------------------------
// GUI
// ---------------------------------------------------------------------------

const gui = new GUI({ title: 'Strange Cosmos' })

const selector = { visualization: state.viz.id }
const vizController = gui
  .add(selector, 'visualization', Object.fromEntries(visualizations.map((v) => [v.name, v.id])))
  .name('visualization')
  .onChange((id: string) => selectVisualization(getVisualization(id)))

const paramFolder = gui.addFolder('Parameters')

function rebuildParamFolder(): void {
  clearFolder(paramFolder)
  buildParamControls(paramFolder, state.viz.params, state.values, queueRegenerate)
  paramFolder.add({ reset: () => selectVisualization(state.viz) }, 'reset').name('↺ reset parameters')
}

const lookFolder = gui.addFolder('Appearance')
const applyAppearance = () => {
  cloud.setAppearance(appearance)
  stage.controls.autoRotate = appearance.autoRotate
  stage.controls.autoRotateSpeed = appearance.rotateSpeed
}
lookFolder.add(appearance, 'pointSize', 1, 80, 0.5).name('point size').onChange(applyAppearance)
lookFolder.add(appearance, 'opacity', 0.05, 1, 0.01).onChange(applyAppearance)
lookFolder.addColor(appearance, 'colorLow').name('slow color').onChange(applyAppearance)
lookFolder.addColor(appearance, 'colorHigh').name('fast color').onChange(applyAppearance)
lookFolder.add(appearance, 'autoRotate').name('auto rotate').onChange(applyAppearance)
lookFolder.add(appearance, 'rotateSpeed', -5, 5, 0.1).name('rotate speed').onChange(applyAppearance)
lookFolder.add(appearance, 'drawSeconds', 0, 15, 0.5).name('draw duration (s)')

const actionsFolder = gui.addFolder('Actions')
const actions = {
  replay: () => regenerate(true),
  copyLink: async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      copyController.name('✓ link copied')
    } catch {
      copyController.name('✗ copy failed')
    }
    setTimeout(() => copyController.name('copy share link'), 1500)
  },
  savePng: () => {
    const a = document.createElement('a')
    a.href = stage.screenshot()
    a.download = `strange-cosmos-${state.viz.id}.png`
    a.click()
  },
}
actionsFolder.add(actions, 'replay').name('▶ replay drawing')
const copyController = actionsFolder.add(actions, 'copyLink').name('copy share link')
actionsFolder.add(actions, 'savePng').name('save PNG')

// Keyboard: H toggles the panel for clean screenshots.
window.addEventListener('keydown', (e) => {
  if (e.key === 'h' && !(e.target instanceof HTMLInputElement)) gui.show(gui._hidden)
})

// ---------------------------------------------------------------------------
// Animation
// ---------------------------------------------------------------------------

stage.onFrame((dt) => {
  if (!state.animatingReveal) return
  state.revealed += (cloud.count / appearance.drawSeconds) * dt
  if (state.revealed >= cloud.count) {
    state.revealed = cloud.count
    state.animatingReveal = false
  }
  cloud.setVisibleCount(state.revealed)
})

// ---------------------------------------------------------------------------
// Boot — restore from URL if present
// ---------------------------------------------------------------------------

const fromUrl = readUrlState()
const initialViz = getVisualization(fromUrl.vizId)
selector.visualization = initialViz.id
vizController.updateDisplay()
applyAppearance()
selectVisualization(initialViz, applyUrlValues(initialViz.params, defaultValues(initialViz.params), fromUrl.values))
stage.start()
