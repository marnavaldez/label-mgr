import type { CSSProperties } from 'react'
import type { Region } from '../types'
import { IconDown, IconEye, IconEyeOff, IconTrash, IconUp } from './Icons'

interface Props {
  regions: Region[]
  selectedId: string | null
  onSelect: (id: string) => void
  onRename: (id: string, label: string) => void
  onToggle: (id: string) => void
  onReorder: (id: string, offset: -1 | 1) => void
  onRemove: (id: string) => void
}

const pct = (v: number) => (v * 100).toFixed(1)

export default function RegionList({
  regions,
  selectedId,
  onSelect,
  onRename,
  onToggle,
  onReorder,
  onRemove,
}: Props) {
  if (regions.length === 0) {
    return (
      <p className="muted small">
        Aún no hay regiones. Arrastra sobre la página para dibujar una, o aplica una plantilla.
      </p>
    )
  }

  return (
    <ol className="region-list">
      {regions.map((region, index) => {
        const selected = region.id === selectedId
        return (
          <li
            key={region.id}
            className={`region-item${selected ? ' is-selected' : ''}${region.enabled ? '' : ' is-disabled'}`}
            style={{ '--c': region.color } as CSSProperties}
            onClick={() => onSelect(region.id)}
          >
            <span className="region-swatch">{index + 1}</span>
            <div className="region-body">
              <input
                className="region-name"
                value={region.label}
                aria-label={`Nombre de la región ${index + 1}`}
                onChange={(e) => onRename(region.id, e.target.value)}
              />
              {selected && (
                <span className="region-dims">
                  {pct(region.w)} × {pct(region.h)} % · en {pct(region.x)}, {pct(region.y)}
                </span>
              )}
            </div>
            <div className="region-actions" onClick={(e) => e.stopPropagation()}>
              <button
                type="button"
                className="icon-btn"
                title={region.enabled ? 'Excluir del recorte' : 'Incluir en el recorte'}
                aria-label={region.enabled ? 'Excluir del recorte' : 'Incluir en el recorte'}
                onClick={() => onToggle(region.id)}
              >
                {region.enabled ? <IconEye /> : <IconEyeOff />}
              </button>
              <button
                type="button"
                className="icon-btn is-extra"
                title="Subir"
                aria-label="Subir"
                disabled={index === 0}
                onClick={() => onReorder(region.id, -1)}
              >
                <IconUp />
              </button>
              <button
                type="button"
                className="icon-btn is-extra"
                title="Bajar"
                aria-label="Bajar"
                disabled={index === regions.length - 1}
                onClick={() => onReorder(region.id, 1)}
              >
                <IconDown />
              </button>
              <button
                type="button"
                className="icon-btn is-extra is-danger"
                title="Eliminar"
                aria-label="Eliminar"
                onClick={() => onRemove(region.id)}
              >
                <IconTrash />
              </button>
            </div>
          </li>
        )
      })}
    </ol>
  )
}
