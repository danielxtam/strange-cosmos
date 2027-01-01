import type { Category, Visualization } from './types'

/** Pre-rendered previews live in public/thumbnails, one per visualization id. */
const thumbnailUrl = (id: string) => `${import.meta.env.BASE_URL}thumbnails/${id}.jpg`

/**
 * Full-screen grid of every visualization, grouped by category.
 * Built on <dialog>, which provides Esc-to-close, focus trapping and focus restoration.
 */
export class Gallery {
  private readonly tiles = new Map<string, HTMLButtonElement>()

  constructor(
    private readonly dialog: HTMLDialogElement,
    categories: Category[],
    onPick: (viz: Visualization) => void,
  ) {
    const content = dialog.querySelector<HTMLElement>('.gallery-content')!

    for (const category of categories) {
      const section = document.createElement('section')
      const heading = document.createElement('h3')
      heading.textContent = category.name
      const grid = document.createElement('div')
      grid.className = 'gallery-grid'

      for (const viz of category.visualizations) {
        const tile = this.createTile(viz)
        tile.addEventListener('click', () => {
          this.close()
          onPick(viz)
        })
        this.tiles.set(viz.id, tile)
        grid.append(tile)
      }
      section.append(heading, grid)
      content.append(section)
    }

    dialog.querySelector('.gallery-close')!.addEventListener('click', () => this.close())
  }

  get isOpen(): boolean {
    return this.dialog.open
  }

  /** Open with the current visualization highlighted, focused and scrolled into view. */
  open(currentId: string): void {
    if (this.isOpen) return
    for (const [id, tile] of this.tiles) {
      if (id === currentId) tile.setAttribute('aria-current', 'true')
      else tile.removeAttribute('aria-current')
    }
    this.dialog.showModal()
    const current = this.tiles.get(currentId)
    current?.focus({ preventScroll: true })
    current?.scrollIntoView({ block: 'center' })
  }

  close(): void {
    this.dialog.close()
  }

  private createTile(viz: Visualization): HTMLButtonElement {
    const tile = document.createElement('button')
    tile.type = 'button'
    tile.className = 'gallery-tile'
    tile.title = viz.description

    const image = document.createElement('img')
    image.alt = '' // decorative: the name is right below it
    image.loading = 'lazy'
    image.width = 480
    image.height = 360
    // No thumbnail yet (e.g. a newly added visualization): keep the blank frame, not a broken icon.
    image.addEventListener('error', () => (image.style.visibility = 'hidden'))
    image.src = thumbnailUrl(viz.id)

    const name = document.createElement('span')
    name.textContent = viz.name

    tile.append(image, name)
    return tile
  }
}
