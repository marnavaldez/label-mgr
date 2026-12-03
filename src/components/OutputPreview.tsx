import { useEffect, useRef, useState } from 'react'
import type { Region } from '../types'

/** Height / width of a 4×6 in label. */
const LABEL_RATIO = 1.5

interface Props {
  imageUrl: string
  regions: Region[]
}

interface Stats {
  width: number
  height: number
  parts: number
}

function isBlank(ctx: CanvasRenderingContext2D, width: number, height: number) {
  if (width < 1 || height < 1) return true
  const { data } = ctx.getImageData(0, 0, width, height)
  for (let i = 0; i < data.length; i += 4) {
    if (data[i] < 250 || data[i + 1] < 250 || data[i + 2] < 250) return false
  }
  return true
}

/**
 * Stacks the regions of the low resolution page preview, like the backend does at
 * full resolution, so the result can be seen while the regions are edited.
 */
export default function OutputPreview({ imageUrl, regions }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [image, setImage] = useState<HTMLImageElement | null>(null)
  const [stats, setStats] = useState<Stats | null>(null)

  useEffect(() => {
    const img = new Image()
    img.onload = () => setImage(img)
    img.src = imageUrl
    return () => {
      img.onload = null
    }
  }, [imageUrl])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || !image) return

    // Crop every enabled region into its own canvas, skipping blank ones
    const parts = regions
      .filter((r) => r.enabled)
      .map((r) => {
        const sx = Math.round(r.x * image.naturalWidth)
        const sy = Math.round(r.y * image.naturalHeight)
        const sw = Math.max(1, Math.round(r.w * image.naturalWidth))
        const sh = Math.max(1, Math.round(r.h * image.naturalHeight))
        const part = document.createElement('canvas')
        part.width = sw
        part.height = sh
        const ctx = part.getContext('2d', { willReadFrequently: true })!
        ctx.drawImage(image, sx, sy, sw, sh, 0, 0, sw, sh)
        return isBlank(ctx, sw, sh) ? null : part
      })
      .filter((p): p is HTMLCanvasElement => p !== null)

    const width = Math.max(0, ...parts.map((p) => p.width))
    const heights = parts.map((p) => Math.round((p.height * width) / p.width))
    const height = heights.reduce((a, b) => a + b, 0)

    canvas.width = Math.max(width, 1)
    canvas.height = Math.max(height, 1)
    const ctx = canvas.getContext('2d')!
    ctx.fillStyle = '#fff'
    ctx.fillRect(0, 0, canvas.width, canvas.height)

    let y = 0
    parts.forEach((part, i) => {
      ctx.drawImage(part, 0, y, width, heights[i])
      y += heights[i]
    })

    setStats(parts.length ? { width, height, parts: parts.length } : null)
  }, [image, regions])

  const ratio = stats ? stats.height / stats.width : 0
  // Share of the 4×6 label the image covers once it is scaled to fit
  const coverage = ratio <= LABEL_RATIO ? ratio / LABEL_RATIO : LABEL_RATIO / ratio
  const tooTall = ratio > LABEL_RATIO

  return (
    <div className="output">
      <div className="label-frame" aria-label="Vista previa de la etiqueta 4×6">
        <canvas ref={canvasRef} className={stats ? '' : 'is-hidden'} />
        {!stats && (
          <p className="output-empty">
            Agrega o activa al menos una región con contenido para ver el resultado.
          </p>
        )}
      </div>

      {stats && (
        <dl className="output-stats">
          <div>
            <dt>Secciones</dt>
            <dd>{stats.parts}</dd>
          </div>
          <div>
            <dt>Uso 4×6</dt>
            <dd className={coverage < 0.7 ? 'is-warn' : ''}>{Math.round(coverage * 100)}%</dd>
          </div>
          <div>
            <dt>Limita</dt>
            <dd>{tooTall ? 'Alto' : 'Ancho'}</dd>
          </div>
        </dl>
      )}
    </div>
  )
}
