import { useEffect, useMemo, useRef, useState } from 'react'
import type { DragEvent } from 'react'
import { useMutation, useQuery } from '@tanstack/react-query'
import { cropLabel, fetchPagePreview, fetchTemplates } from '../api'
import Dropzone from '../components/Dropzone'
import OutputPreview from '../components/OutputPreview'
import PageEditor from '../components/PageEditor'
import RegionList from '../components/RegionList'
import { IconDownload, IconFile, IconPrint, IconUpload } from '../components/Icons'
import { downloadBlob, isPdf, outputName, printLabel } from '../lib/files'
import { regionsFromTemplate, useRegions } from '../lib/useRegions'

const ZOOM_STEPS = [0.5, 0.75, 1, 1.25, 1.5, 2, 2.5]
const GUIDE_KEY = 'label-mgr:guide-template'

export default function LabelWorkspace() {
  const [file, setFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [guideId, setGuideId] = useState<string>(() => localStorage.getItem(GUIDE_KEY) ?? '')
  const [showGuides, setShowGuides] = useState(true)
  const [zoom, setZoom] = useState(1)
  const [dragOver, setDragOver] = useState(false)
  const replaceInputRef = useRef<HTMLInputElement>(null)

  const regions = useRegions()
  const enabledRegions = regions.regions.filter((r) => r.enabled)

  const templatesQuery = useQuery({ queryKey: ['templates'], queryFn: fetchTemplates })
  const templates = useMemo(
    () => (Array.isArray(templatesQuery.data) ? templatesQuery.data : []),
    [templatesQuery.data]
  )
  const guideTemplate = templates.find((t) => t.id === guideId) ?? templates[0] ?? null

  // First visit: start from the default template
  useEffect(() => {
    if (templates.length && regions.regions.length === 0 && !localStorage.getItem('label-mgr:regions-init')) {
      localStorage.setItem('label-mgr:regions-init', '1')
      regions.load(regionsFromTemplate(templates[0]))
    }
  }, [templates, regions])

  useEffect(() => {
    if (guideTemplate) localStorage.setItem(GUIDE_KEY, guideTemplate.id)
  }, [guideTemplate])

  // Free the previous page image
  useEffect(() => () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl)
  }, [previewUrl])

  const previewMutation = useMutation({
    mutationFn: fetchPagePreview,
    onSuccess: (blob) => setPreviewUrl(URL.createObjectURL(blob)),
    onError: (e: Error) => setError(`No se pudo leer el PDF: ${e.message}`),
  })

  const cropMutation = useMutation({
    mutationFn: ({ action }: { action: 'download' | 'print' }) =>
      cropLabel(file!, enabledRegions).then((blob) => ({ blob, action })),
    onSuccess: ({ blob, action }) => {
      if (action === 'download') downloadBlob(blob, outputName(file!))
      else printLabel(blob)
    },
    onError: (e: Error) => setError(`No se pudo generar la etiqueta: ${e.message}`),
  })

  const openFile = (next: File) => {
    if (!isPdf(next)) {
      setError(`"${next.name}" no es un PDF.`)
      return
    }
    setError(null)
    setFile(next)
    previewMutation.mutate(next)
  }

  const handleDrop = (event: DragEvent) => {
    event.preventDefault()
    setDragOver(false)
    const dropped = event.dataTransfer.files[0]
    if (dropped) openFile(dropped)
  }

  const errorBanner = error && (
    <div className="banner is-error" role="alert">
      <span>{error}</span>
      <button type="button" className="link-btn" onClick={() => setError(null)}>
        Cerrar
      </button>
    </div>
  )

  if (!previewUrl) {
    return (
      <main className="landing">
        {errorBanner}
        <Dropzone onFile={openFile} busy={previewMutation.isPending} />
      </main>
    )
  }

  const zoomIndex = ZOOM_STEPS.indexOf(zoom)

  return (
    <div
      className="workspace"
      onDragOver={(e) => {
        e.preventDefault()
        setDragOver(true)
      }}
      onDrop={handleDrop}
    >
      <aside className="sidebar">
        <section className="card">
          <h2 className="card-title">Archivo</h2>
          <div className="file-row">
            <IconFile />
            <span className="file-name" title={file?.name}>
              {file?.name}
            </span>
          </div>
          <button type="button" className="btn is-ghost is-block" onClick={() => replaceInputRef.current?.click()}>
            <IconUpload /> Cambiar PDF
          </button>
          <input
            ref={replaceInputRef}
            type="file"
            accept="application/pdf,.pdf"
            hidden
            onChange={(e) => {
              const next = e.target.files?.[0]
              if (next) openFile(next)
              e.target.value = ''
            }}
          />
        </section>

        <section className="card">
          <h2 className="card-title">Guías</h2>
          <label className="field">
            <span>Plantilla de etiqueta</span>
            <select value={guideTemplate?.id ?? ''} onChange={(e) => setGuideId(e.target.value)}>
              {templates.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </label>
          {guideTemplate && <p className="muted small">{guideTemplate.description}</p>}
          <div className="row">
            <label className="switch">
              <input type="checkbox" checked={showGuides} onChange={(e) => setShowGuides(e.target.checked)} />
              <span>Mostrar guías</span>
            </label>
            <button
              type="button"
              className="btn is-ghost is-small"
              disabled={!guideTemplate}
              onClick={() => guideTemplate && regions.load(regionsFromTemplate(guideTemplate))}
            >
              Usar plantilla
            </button>
          </div>
        </section>

        <section className="card is-grow">
          <h2 className="card-title">
            Regiones <span className="muted">· orden de apilado</span>
          </h2>
          <RegionList
            regions={regions.regions}
            selectedId={regions.selectedId}
            onSelect={regions.select}
            onRename={regions.rename}
            onToggle={regions.toggle}
            onReorder={regions.reorder}
            onRemove={regions.remove}
          />
          <p className="hint">
            <kbd>Arrastra</kbd> en la página para crear · <kbd>←↑→↓</kbd> mover ·{' '}
            <kbd>Supr</kbd> eliminar
          </p>
        </section>
      </aside>

      <main className="stage">
        <div className="stage-toolbar">
          <div className="zoom">
            <button
              type="button"
              className="icon-btn"
              aria-label="Alejar"
              disabled={zoomIndex <= 0}
              onClick={() => setZoom(ZOOM_STEPS[zoomIndex - 1])}
            >
              −
            </button>
            <button type="button" className="zoom-value" onClick={() => setZoom(1)} title="Ajustar al ancho">
              {Math.round(zoom * 100)}%
            </button>
            <button
              type="button"
              className="icon-btn"
              aria-label="Acercar"
              disabled={zoomIndex >= ZOOM_STEPS.length - 1}
              onClick={() => setZoom(ZOOM_STEPS[zoomIndex + 1])}
            >
              +
            </button>
          </div>
          <span className="muted small">Las guías punteadas muestran la plantilla; las regiones se pegan a ellas.</span>
        </div>
        <div className="stage-scroll">
          <PageEditor
            imageUrl={previewUrl}
            regions={regions.regions}
            selectedId={regions.selectedId}
            guideTemplate={guideTemplate}
            showGuides={showGuides}
            zoom={zoom}
            onSelect={regions.select}
            onChange={regions.update}
            onCreate={regions.add}
            onRemove={regions.remove}
          />
        </div>
        {errorBanner}
      </main>

      <aside className="result">
        <section className="card is-grow">
          <h2 className="card-title">Resultado</h2>
          <OutputPreview imageUrl={previewUrl} regions={regions.regions} />
          <div className="actions">
            <button
              type="button"
              className="btn is-primary is-block"
              disabled={!enabledRegions.length || cropMutation.isPending}
              onClick={() => cropMutation.mutate({ action: 'download' })}
            >
              <IconDownload /> {cropMutation.isPending ? 'Generando…' : 'Descargar PNG'}
            </button>
            <button
              type="button"
              className="btn is-ghost is-block"
              disabled={!enabledRegions.length || cropMutation.isPending}
              onClick={() => cropMutation.mutate({ action: 'print' })}
            >
              <IconPrint /> Imprimir 4×6
            </button>
          </div>
          <p className="muted small">La imagen final se genera a 300 dpi en el servidor.</p>
        </section>
      </aside>

      {dragOver && (
        <div className="drop-overlay" onDragLeave={() => setDragOver(false)}>
          <IconUpload width={32} height={32} />
          Suelta el PDF para reemplazar el actual
        </div>
      )}
    </div>
  )
}
