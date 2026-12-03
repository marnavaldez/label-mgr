import { useRef, useState } from 'react'
import type { DragEvent } from 'react'
import { IconUpload } from './Icons'

interface Props {
  onFile: (file: File) => void
  busy?: boolean
}

const STEPS = [
  ['Sube el PDF', 'La etiqueta tal como la descargas de Mercado Libre.'],
  ['Ajusta las regiones', 'Arrastra, redimensiona u ordena las secciones a recortar.'],
  ['Descarga o imprime', 'Una sola imagen lista para la etiqueta térmica 4×6.'],
]

export default function Dropzone({ onFile, busy }: Props) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [over, setOver] = useState(false)

  const handleDrop = (event: DragEvent) => {
    event.preventDefault()
    setOver(false)
    const file = event.dataTransfer.files[0]
    if (file) onFile(file)
  }

  return (
    <div className="empty">
      <button
        type="button"
        className={`dropzone${over ? ' is-over' : ''}`}
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault()
          setOver(true)
        }}
        onDragLeave={() => setOver(false)}
        onDrop={handleDrop}
        disabled={busy}
      >
        <span className="dropzone-icon">
          <IconUpload width={28} height={28} />
        </span>
        <span className="dropzone-title">
          {busy ? 'Procesando PDF…' : 'Arrastra aquí el PDF de tu etiqueta'}
        </span>
        <span className="dropzone-hint">
          o <u>haz clic para elegir un archivo</u> · solo PDF, se usa la primera página
        </span>
      </button>
      <input
        ref={inputRef}
        type="file"
        accept="application/pdf,.pdf"
        hidden
        data-testid="file-input"
        onChange={(e) => {
          const file = e.target.files?.[0]
          if (file) onFile(file)
          e.target.value = ''
        }}
      />

      <ol className="steps">
        {STEPS.map(([title, text], i) => (
          <li key={title}>
            <span className="step-num">{i + 1}</span>
            <div>
              <strong>{title}</strong>
              <p>{text}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  )
}
