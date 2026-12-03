import { describe, expect, test } from 'vitest'
import { MIN_SIZE, drawRect, guidesFrom, moveRect, nextColor, nudgeRect, resizeRect } from './geometry'

const noGuides = { xs: [], ys: [] }
const noSnap = { x: 0, y: 0 }
const rect = { x: 0.2, y: 0.2, w: 0.2, h: 0.1 }

describe('moveRect', () => {
  test('moves by the pointer delta', () => {
    const { rect: r } = moveRect(rect, 0.1, 0.05, noGuides, noSnap)
    expect(r.x).toBeCloseTo(0.3)
    expect(r.y).toBeCloseTo(0.25)
  })

  test('stays inside the page', () => {
    const { rect: r } = moveRect(rect, 5, -5, noGuides, noSnap)
    expect(r).toMatchObject({ x: 0.8, y: 0 })
  })

  test('snaps the closest edge to a guide', () => {
    const guides = { xs: [0.5], ys: [] }
    // Right edge ends at 0.495, within 0.01 of the guide
    const result = moveRect(rect, 0.095, 0, guides, { x: 0.01, y: 0.01 })
    expect(result.rect.x + result.rect.w).toBeCloseTo(0.5)
    expect(result.snapX).toBe(0.5)
  })
})

describe('resizeRect', () => {
  test('moves only the dragged edges', () => {
    const { rect: r } = resizeRect(rect, 'se', 0.1, 0.1, noGuides, noSnap)
    expect(r).toMatchObject({ x: 0.2, y: 0.2 })
    expect(r.w).toBeCloseTo(0.3)
    expect(r.h).toBeCloseTo(0.2)
  })

  test('flips when an edge crosses the opposite one', () => {
    const { rect: r } = resizeRect(rect, 'e', -0.3, 0, noGuides, noSnap)
    expect(r.x).toBeCloseTo(0.1)
    expect(r.w).toBeCloseTo(0.1)
  })

  test('keeps a minimum size', () => {
    const { rect: r } = resizeRect(rect, 'n', 0, 0.1, noGuides, noSnap)
    expect(r.h).toBe(MIN_SIZE)
  })
})

describe('drawRect', () => {
  test('builds a rect from any drag direction', () => {
    const { rect: r } = drawRect(0.5, 0.5, 0.3, 0.2, noGuides, noSnap)
    expect(r.x).toBeCloseTo(0.3)
    expect(r.y).toBeCloseTo(0.2)
    expect(r.w).toBeCloseTo(0.2)
    expect(r.h).toBeCloseTo(0.3)
  })
})

test('guidesFrom includes page borders and rect edges', () => {
  const guides = guidesFrom([rect])
  expect(guides.xs).toEqual(expect.arrayContaining([0, 1, 0.2, 0.4]))
  expect(guides.ys).toEqual(expect.arrayContaining([0, 1, 0.2]))
})

test('nudgeRect stays inside the page', () => {
  expect(nudgeRect(rect, -1, 0).x).toBe(0)
})

test('nextColor skips colors in use', () => {
  const first = nextColor([])
  expect(nextColor([first])).not.toBe(first)
})
