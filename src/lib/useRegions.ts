import { useCallback, useEffect, useReducer } from 'react'
import type { Rect, Region, Template } from '../types'
import { nextColor } from './geometry'

const STORAGE_KEY = 'label-mgr:regions'

let counter = 0
// crypto.randomUUID is not available on plain http LAN addresses, so keep it simple
const newId = () => `r${Date.now().toString(36)}${(counter++).toString(36)}`

type Action =
  | { type: 'load'; regions: Region[] }
  | { type: 'add'; rect: Rect }
  | { type: 'update'; id: string; rect: Rect }
  | { type: 'rename'; id: string; label: string }
  | { type: 'toggle'; id: string }
  | { type: 'remove'; id: string }
  | { type: 'reorder'; id: string; offset: -1 | 1 }
  | { type: 'select'; id: string | null }

interface State {
  regions: Region[]
  selectedId: string | null
}

export function regionsFromTemplate(template: Template): Region[] {
  const used: string[] = []
  return template.regions.map((r) => {
    const color = nextColor(used)
    used.push(color)
    return { x: r.x, y: r.y, w: r.w, h: r.h, label: r.label, id: newId(), color, enabled: true }
  })
}

function reducer(state: State, action: Action): State {
  const { regions } = state

  switch (action.type) {
    case 'load':
      return { regions: action.regions, selectedId: null }

    case 'add': {
      const region: Region = {
        ...action.rect,
        id: newId(),
        label: `Región ${regions.length + 1}`,
        color: nextColor(regions.map((r) => r.color)),
        enabled: true,
      }
      return { regions: [...regions, region], selectedId: region.id }
    }

    case 'update':
      return {
        ...state,
        regions: regions.map((r) => (r.id === action.id ? { ...r, ...action.rect } : r)),
      }

    case 'rename':
      return {
        ...state,
        regions: regions.map((r) => (r.id === action.id ? { ...r, label: action.label } : r)),
      }

    case 'toggle':
      return {
        ...state,
        regions: regions.map((r) => (r.id === action.id ? { ...r, enabled: !r.enabled } : r)),
      }

    case 'remove':
      return {
        regions: regions.filter((r) => r.id !== action.id),
        selectedId: state.selectedId === action.id ? null : state.selectedId,
      }

    case 'reorder': {
      const index = regions.findIndex((r) => r.id === action.id)
      const target = index + action.offset
      if (index < 0 || target < 0 || target >= regions.length) return state
      const next = [...regions]
      ;[next[index], next[target]] = [next[target], next[index]]
      return { ...state, regions: next }
    }

    case 'select':
      return { ...state, selectedId: action.id }
  }
}

function loadSaved(): Region[] {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]')
    return Array.isArray(saved) ? saved : []
  } catch {
    return []
  }
}

/** Crop regions, kept in localStorage so the next label starts with the same layout. */
export function useRegions() {
  const [state, dispatch] = useReducer(reducer, undefined, () => ({
    regions: loadSaved(),
    selectedId: null,
  }))

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.regions))
    } catch {
      // Storage full or disabled: the layout just won't be remembered
    }
  }, [state.regions])

  return {
    ...state,
    load: useCallback((regions: Region[]) => dispatch({ type: 'load', regions }), []),
    add: useCallback((rect: Rect) => dispatch({ type: 'add', rect }), []),
    update: useCallback((id: string, rect: Rect) => dispatch({ type: 'update', id, rect }), []),
    rename: useCallback((id: string, label: string) => dispatch({ type: 'rename', id, label }), []),
    toggle: useCallback((id: string) => dispatch({ type: 'toggle', id }), []),
    remove: useCallback((id: string) => dispatch({ type: 'remove', id }), []),
    reorder: useCallback((id: string, offset: -1 | 1) => dispatch({ type: 'reorder', id, offset }), []),
    select: useCallback((id: string | null) => dispatch({ type: 'select', id }), []),
  }
}
