import type { Rect, Template } from './types'

const BASE = '/api/v1/parser'

async function errorMessage(response: Response): Promise<string> {
  try {
    const body = await response.json()
    if (typeof body.detail === 'string') return body.detail
  } catch {
    // Body is not JSON
  }
  return `Error ${response.status}`
}

export async function fetchVersion(): Promise<string> {
  const response = await fetch(`${BASE}/version`)
  if (!response.ok) throw new Error(await errorMessage(response))
  const body = await response.json()
  return body.version
}

export async function fetchTemplates(): Promise<Template[]> {
  const response = await fetch(`${BASE}/templates`)
  if (!response.ok) throw new Error(await errorMessage(response))
  return response.json()
}

/** Renders the first page of the PDF on the backend, so preview and crop match. */
export async function fetchPagePreview(file: File): Promise<Blob> {
  const formData = new FormData()
  formData.append('file', file)

  const response = await fetch(`${BASE}/pdf/preview`, { method: 'POST', body: formData })
  if (!response.ok) throw new Error(await errorMessage(response))
  return response.blob()
}

/** Crops the label at full resolution with the given regions, in stacking order. */
export async function cropLabel(file: File, regions: Rect[]): Promise<Blob> {
  const formData = new FormData()
  formData.append('file', file)
  formData.append(
    'regions',
    JSON.stringify(regions.map(({ x, y, w, h }) => ({ x, y, w, h })))
  )

  const response = await fetch(`${BASE}/image/crop`, { method: 'POST', body: formData })
  if (!response.ok) throw new Error(await errorMessage(response))
  return response.blob()
}
