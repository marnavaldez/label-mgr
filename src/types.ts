/** A crop area as fractions (0-1) of the page width and height. */
export interface Rect {
  x: number
  y: number
  w: number
  h: number
}

export interface Region extends Rect {
  id: string
  label: string
  color: string
  /** Excluded regions stay on the page but are not sent to the backend. */
  enabled: boolean
}

export interface Template {
  id: string
  name: string
  description: string
  regions: (Rect & { id: string; label: string })[]
}
