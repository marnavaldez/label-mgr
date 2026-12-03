import { useRef, useState } from 'react'
import type { CSSProperties, PointerEvent as ReactPointerEvent, KeyboardEvent } from 'react'
import type { Rect, Region, Template } from '../types'
import {
  HANDLES,
  drawRect,
  guidesFrom,
  moveRect,
  nudgeRect,
  resizeRect,
  type DragResult,
  type Handle,
} from '../lib/geometry'

/** Pixels within which an edge snaps to a guide. */
const SNAP_PX = 6
/** Pointer travel (px) before a click on the page becomes a new region. */
const DRAW_THRESHOLD_PX = 4

interface Props {
  imageUrl: string
  regions: Region[]
  selectedId: string | null
  guideTemplate: Template | null
  showGuides: boolean
  zoom: number
  onSelect: (id: string | null) => void
  onChange: (id: string, rect: Rect) => void
  onCreate: (rect: Rect) => void
  onRemove: (id: string) => void
}

type Drag =
  | { mode: 'move'; id: string; start: Rect; px: number; py: number }
  | { mode: 'resize'; id: string; handle: Handle; start: Rect; px: number; py: number }
  | { mode: 'draw'; px: number; py: number; drawing: boolean }

const pct = (value: number) => `${value * 100}%`

const sameRect = (a: Rect, b: Rect) =>
  Math.abs(a.x - b.x) < 0.002 &&
  Math.abs(a.y - b.y) < 0.002 &&
  Math.abs(a.w - b.w) < 0.002 &&
  Math.abs(a.h - b.h) < 0.002

const boxStyle = (r: Rect) => ({
  left: pct(r.x),
  top: pct(r.y),
  width: pct(r.w),
  height: pct(r.h),
})

export default function PageEditor({
  imageUrl,
  regions,
  selectedId,
  guideTemplate,
  showGuides,
  zoom,
  onSelect,
  onChange,
  onCreate,
  onRemove,
}: Props) {
  const pageRef = useRef<HTMLDivElement>(null)
  const overlayRef = useRef<HTMLDivElement>(null)
  const dragRef = useRef<Drag | null>(null)
  const [draft, setDraft] = useState<Rect | null>(null)
  const [snapLines, setSnapLines] = useState<{ x: number | null; y: number | null }>({
    x: null,
    y: null,
  })

  const templateRects = showGuides && guideTemplate ? guideTemplate.regions : []

  /** Pointer position as fractions of the page, plus the page size in px. */
  const point = (event: ReactPointerEvent) => {
    const box = overlayRef.current!.getBoundingClientRect()
    return {
      x: (event.clientX - box.left) / box.width,
      y: (event.clientY - box.top) / box.height,
      width: box.width,
      height: box.height,
    }
  }

  const begin = (event: ReactPointerEvent, drag: Drag) => {
    if (event.button !== 0) return
    event.stopPropagation()
    event.preventDefault()
    // preventDefault stops the browser from focusing, but keyboard shortcuts need it
    pageRef.current?.focus({ preventScroll: true })
    overlayRef.current?.setPointerCapture(event.pointerId)
    dragRef.current = drag
  }

  const startMove = (event: ReactPointerEvent, region: Region) => {
    const p = point(event)
    onSelect(region.id)
    begin(event, { mode: 'move', id: region.id, start: region, px: p.x, py: p.y })
  }

  const startResize = (event: ReactPointerEvent, region: Region, handle: Handle) => {
    const p = point(event)
    begin(event, { mode: 'resize', id: region.id, handle, start: region, px: p.x, py: p.y })
  }

  const startDraw = (event: ReactPointerEvent) => {
    const p = point(event)
    begin(event, { mode: 'draw', px: p.x, py: p.y, drawing: false })
  }

  const handlePointerMove = (event: ReactPointerEvent) => {
    const drag = dragRef.current
    if (!drag) return

    const p = point(event)
    const snap = { x: SNAP_PX / p.width, y: SNAP_PX / p.height }
    // Snap to the template guides and to the other regions
    const others = regions.filter((r) => drag.mode === 'draw' || r.id !== drag.id)
    const guides = guidesFrom([...templateRects, ...others])

    let result: DragResult
    if (drag.mode === 'move') {
      result = moveRect(drag.start, p.x - drag.px, p.y - drag.py, guides, snap)
      onChange(drag.id, result.rect)
    } else if (drag.mode === 'resize') {
      result = resizeRect(drag.start, drag.handle, p.x - drag.px, p.y - drag.py, guides, snap)
      onChange(drag.id, result.rect)
    } else {
      const travel = Math.hypot((p.x - drag.px) * p.width, (p.y - drag.py) * p.height)
      if (!drag.drawing && travel < DRAW_THRESHOLD_PX) return
      drag.drawing = true
      result = drawRect(drag.px, drag.py, p.x, p.y, guides, snap)
      setDraft(result.rect)
    }
    setSnapLines({ x: result.snapX, y: result.snapY })
  }

  const handlePointerUp = () => {
    const drag = dragRef.current
    dragRef.current = null
    setSnapLines({ x: null, y: null })

    if (drag?.mode === 'draw') {
      if (drag.drawing && draft) onCreate(draft)
      else onSelect(null) // A plain click on the page clears the selection
      setDraft(null)
    }
  }

  const handleKeyDown = (event: KeyboardEvent) => {
    const selected = regions.find((r) => r.id === selectedId)
    if (!selected) return

    const step = event.shiftKey ? 0.01 : 0.001
    const moves: Record<string, [number, number]> = {
      ArrowLeft: [-step, 0],
      ArrowRight: [step, 0],
      ArrowUp: [0, -step],
      ArrowDown: [0, step],
    }

    if (event.key in moves) {
      event.preventDefault()
      const [dx, dy] = moves[event.key]
      onChange(selected.id, nudgeRect(selected, dx, dy))
    } else if (event.key === 'Delete' || event.key === 'Backspace') {
      event.preventDefault()
      onRemove(selected.id)
    } else if (event.key === 'Escape') {
      onSelect(null)
    }
  }

  return (
    <div
      ref={pageRef}
      className="page"
      style={{ width: `${zoom * 100}%` }}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      aria-label="Página de la etiqueta. Arrastra para crear una región."
    >
      <img src={imageUrl} alt="Página 1 del PDF" draggable={false} />

      <div
        ref={overlayRef}
        className="overlay"
        onPointerDown={startDraw}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
      >
        {templateRects.map((guide) => (
          <div key={guide.id} className="guide" style={boxStyle(guide)}>
            {!regions.some((r) => sameRect(r, guide)) && (
              <span className="guide-label">{guide.label}</span>
            )}
          </div>
        ))}

        {regions.map((region, index) => {
          const selected = region.id === selectedId
          return (
            <div
              key={region.id}
              className={[
                'region',
                selected && 'is-selected',
                !region.enabled && 'is-disabled',
              ]
                .filter(Boolean)
                .join(' ')}
              style={{ ...boxStyle(region), '--c': region.color } as CSSProperties}
              onPointerDown={(e) => startMove(e, region)}
              data-testid="region"
            >
              <span className="region-tag">
                <b>{index + 1}</b> {region.label}
              </span>
              {selected &&
                HANDLES.map((handle) => (
                  <span
                    key={handle}
                    className={`handle handle-${handle}`}
                    onPointerDown={(e) => startResize(e, region, handle)}
                  />
                ))}
            </div>
          )
        })}

        {draft && <div className="region is-draft" style={boxStyle(draft)} />}

        {snapLines.x !== null && <div className="snap-line is-v" style={{ left: pct(snapLines.x) }} />}
        {snapLines.y !== null && <div className="snap-line is-h" style={{ top: pct(snapLines.y) }} />}
      </div>
    </div>
  )
}
