import type { Rect } from '../types'

export type Handle = 'n' | 's' | 'e' | 'w' | 'ne' | 'nw' | 'se' | 'sw'

export const HANDLES: Handle[] = ['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w']

/** Smallest region allowed, as a fraction of the page. */
export const MIN_SIZE = 0.01

export interface Guides {
  xs: number[]
  ys: number[]
}

export interface Snap {
  /** Distance (fraction of the page) within which an edge sticks to a guide. */
  x: number
  y: number
}

export interface DragResult {
  rect: Rect
  /** Guide lines the rect is currently snapped to, to draw them. */
  snapX: number | null
  snapY: number | null
}

const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), max)

/** Closest guide to any of `values`, as the offset to apply to reach it. */
function nearest(values: number[], guides: number[], threshold: number) {
  let best: { offset: number; line: number } | null = null

  for (const value of values) {
    for (const line of guides) {
      const offset = line - value
      if (Math.abs(offset) <= threshold && (!best || Math.abs(offset) < Math.abs(best.offset))) {
        best = { offset, line }
      }
    }
  }
  return best
}

/** Guide lines from rects edges plus the page borders. */
export function guidesFrom(rects: Rect[]): Guides {
  const xs = new Set<number>([0, 1])
  const ys = new Set<number>([0, 1])
  for (const r of rects) {
    xs.add(r.x)
    xs.add(r.x + r.w)
    ys.add(r.y)
    ys.add(r.y + r.h)
  }
  return { xs: [...xs], ys: [...ys] }
}

export function moveRect(start: Rect, dx: number, dy: number, guides: Guides, snap: Snap): DragResult {
  let x = clamp(start.x + dx, 0, 1 - start.w)
  let y = clamp(start.y + dy, 0, 1 - start.h)

  const sx = nearest([x, x + start.w], guides.xs, snap.x)
  const sy = nearest([y, y + start.h], guides.ys, snap.y)
  if (sx) x = clamp(x + sx.offset, 0, 1 - start.w)
  if (sy) y = clamp(y + sy.offset, 0, 1 - start.h)

  return { rect: { ...start, x, y }, snapX: sx?.line ?? null, snapY: sy?.line ?? null }
}

function snapEdge(value: number, lines: number[], threshold: number) {
  const s = nearest([value], lines, threshold)
  return s ? { value: value + s.offset, line: s.line } : { value, line: null }
}

/** Rect from its edges, keeping it inside the page and above the minimum size. */
function fromEdges(left: number, top: number, right: number, bottom: number): Rect {
  const l = clamp(Math.min(left, right), 0, 1)
  const r = clamp(Math.max(left, right), 0, 1)
  const t = clamp(Math.min(top, bottom), 0, 1)
  const b = clamp(Math.max(top, bottom), 0, 1)

  const w = Math.max(r - l, MIN_SIZE)
  const h = Math.max(b - t, MIN_SIZE)
  return { x: Math.min(l, 1 - w), y: Math.min(t, 1 - h), w, h }
}

export function resizeRect(
  start: Rect,
  handle: Handle,
  dx: number,
  dy: number,
  guides: Guides,
  snap: Snap
): DragResult {
  let left = start.x
  let top = start.y
  let right = start.x + start.w
  let bottom = start.y + start.h
  let snapX: number | null = null
  let snapY: number | null = null

  if (handle.includes('w')) ({ value: left, line: snapX } = snapEdge(left + dx, guides.xs, snap.x))
  if (handle.includes('e')) ({ value: right, line: snapX } = snapEdge(right + dx, guides.xs, snap.x))
  if (handle.includes('n')) ({ value: top, line: snapY } = snapEdge(top + dy, guides.ys, snap.y))
  if (handle.includes('s')) ({ value: bottom, line: snapY } = snapEdge(bottom + dy, guides.ys, snap.y))

  return { rect: fromEdges(left, top, right, bottom), snapX, snapY }
}

/** Rect drawn from an anchor point to the current pointer position. */
export function drawRect(
  anchorX: number,
  anchorY: number,
  pointX: number,
  pointY: number,
  guides: Guides,
  snap: Snap
): DragResult {
  const ax = snapEdge(anchorX, guides.xs, snap.x)
  const ay = snapEdge(anchorY, guides.ys, snap.y)
  const px = snapEdge(pointX, guides.xs, snap.x)
  const py = snapEdge(pointY, guides.ys, snap.y)

  return {
    rect: fromEdges(ax.value, ay.value, px.value, py.value),
    snapX: px.line ?? ax.line,
    snapY: py.line ?? ay.line,
  }
}

/** Moves a rect by a keyboard nudge, keeping it inside the page. */
export function nudgeRect(rect: Rect, dx: number, dy: number): Rect {
  return {
    ...rect,
    x: clamp(rect.x + dx, 0, 1 - rect.w),
    y: clamp(rect.y + dy, 0, 1 - rect.h),
  }
}

const COLORS = ['#2f6fed', '#e8590c', '#2b8a3e', '#9c36b5', '#c2255c', '#0b7285', '#a6750b']

/** First palette color not used yet, so each region keeps its color when reordered. */
export function nextColor(used: string[]): string {
  return COLORS.find((c) => !used.includes(c)) ?? COLORS[used.length % COLORS.length]
}
