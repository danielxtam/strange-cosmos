import './style.css'
import GUI from 'lil-gui'
import { Stage } from './core/stage'
import { PointCloudView, type Appearance } from './core/pointCloudView'
import { Gallery } from './core/gallery'
import { buildParamControls, clearFolder } from './core/gui'
import { defaultValues, type ParamValues, type Visualization } from './core/types'
import { applyUrlValues, readUrlState, writeUrlState } from './core/urlState'
import { ParamAnimator, hasAnimatableParams } from './core/animator'
import { categories, categoryOf, getVisualization, visualizations } from './visualizations'

// ---------------------------------------------------------------------------
// Setup
// ---------------------------------------------------------------------------

const canvas = document.querySelector<HTMLCanvasElement>('canvas.webgl')!
const hudCategory = document.querySelector<HTMLElement>('.hud-cat')!
const hudName = document.querySelector<HTMLElement>('.hud-viz')!
const hudDesc = document.querySelector<HTMLElement>('.hud-desc')!
const hudNotice = document.querySelector<HTMLElement>('.hud-notice')!

const stage = new Stage(canvas)
const cloud = new PointCloudView(stage.pixelRatio)
stage.scene.add(cloud.points)
window.addEventListener('resize', () => cloud.setPixelRatio(stage.pixelRatio))

/** Point size and opacity are fallbacks: a visualization can suggest its own. */
const DEFAULT_APPEARANCE: Appearance & { autoRotate: boolean; rotateSpeed: number; drawSeconds: number } = {
  pointSize: 25,
  opacity: 0.7,
  colorLow: '#3b2bd6',
  colorHigh: '#ff8a4c',
  autoRotate: true,
  rotateSpeed: 0.6,
  drawSeconds: 4,
}
const appearance = { ...DEFAULT_APPEARANCE }

const state = {
  viz: visualizations[0] as Visualization,
  values: {} as ParamValues,
  /** How many points are currently revealed by the draw animation. */
  revealed: 0,
  animatingReveal: false,
}

const DEFAULT_ANIMATION_SPEED = 1
/** ▶ animate toggle. Shown only for visualizations with animatable params; reset on every switch. */
const animation = { playing: false, speed: DEFAULT_ANIMATION_SPEED }
const animator = new ParamAnimator()
/** How long the last animated regeneration took, and when it started (ms). */
const animTiming = { lastCost: 0, lastStart: -Infinity }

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
  const data = state.viz.generate(state.values)
  cloud.setData(data)
  hudNotice.textContent = data.notice ?? ''
  saveUrl()

  state.animatingReveal = animate && appearance.drawSeconds > 0
  state.revealed = state.animatingReveal ? 0 : cloud.count
  cloud.setVisibleCount(state.revealed)
}

const saveUrl = () => writeUrlState(state.viz.id, state.viz.params, state.values)

/** The point size and opacity that suit a visualization. */
const suggestedLook = (viz: Visualization) => ({
  pointSize: viz.pointSize ?? DEFAULT_APPEARANCE.pointSize,
  opacity: viz.opacity ?? DEFAULT_APPEARANCE.opacity,
})

function selectVisualization(viz: Visualization, values?: ParamValues): void {
  state.viz = viz

  const category = categoryOf(viz)
  hudCategory.textContent = category.name
  hudName.textContent = viz.name
  hudDesc.textContent = viz.description

  syncSelectors(category.id, viz.id)
  const [lowLabel, highLabel] = viz.colorLabels ?? [`low ${viz.colorBy}`, `high ${viz.colorBy}`]
  colorLowController.name(lowLabel)
  colorHighController.name(highLabel)
  Object.assign(appearance, suggestedLook(viz))
  refreshAppearance()

  loadParams(values ?? defaultValues(viz.params))
}

/** Start the current visualization afresh with these parameter values, leaving the appearance alone. */
function loadParams(values: ParamValues): void {
  const { params, autoplay } = state.viz
  state.values = values
  animator.reset()
  // Each visualization decides whether it starts animated; ones that can't animate are always off.
  animation.playing = hasAnimatableParams(params) && (autoplay ?? false)
  rebuildParamFolder()
  regenerate(true)
}

// ---------------------------------------------------------------------------
// GUI
// ---------------------------------------------------------------------------

const gui = new GUI({ title: 'Strange Cosmos' })
// On phones (portrait or landscape) the open panel hides most of the picture, so start collapsed.
if (window.matchMedia('(max-width: 640px), (max-height: 500px)').matches) gui.close()

// Two-level picker: category first, then a visualization within it.
const vizOptions = (categoryId: string) =>
  Object.fromEntries(
    (categories.find((c) => c.id === categoryId) ?? categories[0]).visualizations.map((v) => [v.name, v.id]),
  )

const selector = { category: categories[0].id, visualization: state.viz.id }
let shownCategoryId = selector.category

/** Give up a dropdown's focus once something is picked, so the keyboard shortcuts work again. */
const releaseFocus = () => {
  if (document.activeElement instanceof HTMLSelectElement) document.activeElement.blur()
}

const categoryController = gui
  .add(selector, 'category', Object.fromEntries(categories.map((c) => [c.name, c.id])))
  .onChange((id: string) => {
    const category = categories.find((c) => c.id === id) ?? categories[0]
    selectVisualization(category.visualizations[0])
    releaseFocus()
  })

const vizController = gui
  .add(selector, 'visualization', vizOptions(selector.category))
  .onChange((id: string) => {
    selectVisualization(getVisualization(id))
    releaseFocus()
  })

/** Keep both dropdowns in step with the current visualization (e.g. after loading a share link). */
function syncSelectors(categoryId: string, vizId: string): void {
  selector.category = categoryId
  selector.visualization = vizId
  categoryController.updateDisplay()
  if (categoryId !== shownCategoryId) {
    vizController.options(vizOptions(categoryId))
    shownCategoryId = categoryId
  }
  vizController.updateDisplay()
}

const paramFolder = gui.addFolder('Parameters')

function rebuildParamFolder(): void {
  clearFolder(paramFolder)
  if (hasAnimatableParams(state.viz.params)) {
    paramFolder
      .add(animation, 'playing')
      .name('▶ animate')
      .onChange((playing: boolean) => {
        // On pause: render the exact final values (the last frames may have been skipped
        // by the time budget) and save them to the URL, which isn't updated while playing
        // because browsers throttle history updates.
        if (!playing) regenerate(false)
      })
    paramFolder.add(animation, 'speed', 0, 4, 0.05).name('animation speed')
  }
  buildParamControls(paramFolder, state.viz.params, state.values, queueRegenerate)
  const reset = () => {
    animation.speed = DEFAULT_ANIMATION_SPEED
    loadParams(defaultValues(state.viz.params))
  }
  paramFolder.add({ reset }, 'reset').name('↺ reset parameters')
}

const lookFolder = gui.addFolder('Appearance')
const applyAppearance = () => {
  cloud.setAppearance(appearance)
  stage.controls.autoRotate = appearance.autoRotate
  stage.controls.autoRotateSpeed = appearance.rotateSpeed
}
/** Apply the appearance and show it in the panel, after changing it from code. */
const refreshAppearance = () => {
  for (const controller of lookFolder.controllers) controller.updateDisplay()
  applyAppearance()
}
lookFolder.add(appearance, 'pointSize', 1, 80, 0.5).name('point size').onChange(applyAppearance)
lookFolder.add(appearance, 'opacity', 0.05, 1, 0.01).onChange(applyAppearance)
const colorLowController = lookFolder.addColor(appearance, 'colorLow').onChange(applyAppearance)
const colorHighController = lookFolder.addColor(appearance, 'colorHigh').onChange(applyAppearance)
lookFolder.add(appearance, 'autoRotate').name('auto rotate').onChange(applyAppearance)
lookFolder.add(appearance, 'rotateSpeed', -5, 5, 0.1).name('rotate speed').onChange(applyAppearance)
lookFolder.add(appearance, 'drawSeconds', 0, 15, 0.5).name('draw duration (s)')
const resetAppearance = () => {
  Object.assign(appearance, DEFAULT_APPEARANCE, suggestedLook(state.viz))
  refreshAppearance()
}
lookFolder.add({ reset: resetAppearance }, 'reset').name('↺ reset appearance')

const actionsFolder = gui.addFolder('Actions')
const actions = {
  replay: () => regenerate(true),
  copyLink: async () => {
    saveUrl() // in case an animation has moved the values since the last save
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

// ---------------------------------------------------------------------------
// Browsing — gallery, previous/next, keyboard shortcuts
// ---------------------------------------------------------------------------

const browseNav = document.querySelector<HTMLElement>('.browse')!
const gallery = new Gallery(document.querySelector<HTMLDialogElement>('dialog.gallery')!, categories, (viz) =>
  selectVisualization(viz),
)

/** Move through all visualizations in registry order, wrapping around at the ends. */
function stepVisualization(offset: 1 | -1): void {
  const count = visualizations.length
  const index = visualizations.indexOf(state.viz)
  selectVisualization(visualizations[(index + offset + count) % count])
}

const openGallery = () => gallery.open(state.viz.id)

browseNav.querySelector('.browse-prev')!.addEventListener('click', () => stepVisualization(-1))
browseNav.querySelector('.browse-next')!.addEventListener('click', () => stepVisualization(1))
browseNav.querySelector('.browse-gallery')!.addEventListener('click', openGallery)

/** Fields that use letter or arrow keys themselves (number boxes, dropdowns). */
const usesKeys = (target: EventTarget | null) =>
  target instanceof HTMLSelectElement || (target instanceof HTMLInputElement && target.type !== 'checkbox')

const onKeyDown = (e: KeyboardEvent) => {
  // Leave browser shortcuts (e.g. Alt+← for back) alone, and don't race through on a held key.
  if (e.ctrlKey || e.metaKey || e.altKey || e.repeat || usesKeys(e.target)) return

  if (gallery.isOpen) {
    if (e.key.toLowerCase() === 'g') gallery.close()
    return
  }

  switch (e.key) {
    case 'ArrowLeft':
      stepVisualization(-1)
      break
    case 'ArrowRight':
      stepVisualization(1)
      break
    case 'g':
    case 'G':
      openGallery()
      break
    case 'h':
    case 'H':
      // Hide the panel and the browse buttons for clean screenshots.
      gui.show(gui._hidden)
      browseNav.hidden = gui._hidden
      break
  }
}
// Capture phase: lil-gui stops key events inside its panel from bubbling up to the window.
window.addEventListener('keydown', onKeyDown, { capture: true })

// ---------------------------------------------------------------------------
// Animation
// ---------------------------------------------------------------------------

stage.onFrame((dt) => {
  // 1. The "drawing" reveal runs first; parameter animation waits until it's done.
  if (state.animatingReveal) {
    state.revealed += (cloud.count / appearance.drawSeconds) * dt
    if (state.revealed >= cloud.count) {
      state.revealed = cloud.count
      state.animatingReveal = false
    }
    cloud.setVisibleCount(state.revealed)
    return
  }

  // 2. Parameter animation: values advance every frame; the cloud is regenerated
  //    when time allows. Spending at most ~half the time regenerating means heavy settings
  //    (e.g. Lorenz at 600k points) update less often instead of freezing the camera.
  if (animation.playing && animator.step(state.viz.params, state.values, dt, animation.speed)) {
    const now = performance.now()
    if (now - animTiming.lastStart >= animTiming.lastCost * 2) {
      cloud.setData(state.viz.generate(state.values))
      cloud.setVisibleCount(cloud.count)
      animTiming.lastStart = now
      animTiming.lastCost = performance.now() - now
    }
  }
})

// ---------------------------------------------------------------------------
// Boot — restore from URL if present
// ---------------------------------------------------------------------------

const fromUrl = readUrlState()
const initialViz = getVisualization(fromUrl.vizId)
selectVisualization(initialViz, applyUrlValues(initialViz.params, defaultValues(initialViz.params), fromUrl.values))
stage.start()
