import { useQuery } from '@tanstack/react-query'
import { fetchVersion } from '../api'
import { IconLogo } from './Icons'

export default function TopBar() {
  const { data: version, isError, isPending } = useQuery({
    queryKey: ['version'],
    queryFn: fetchVersion,
    retry: 1,
  })

  const status = isPending ? 'pending' : isError ? 'down' : 'up'
  const text = isPending ? 'Conectando…' : isError ? 'API sin conexión' : `API v${version}`

  return (
    <header className="topbar">
      <div className="brand">
        <IconLogo />
        <div>
          <span className="brand-name">Label Crop</span>
          <span className="brand-sub">Etiquetas de envío → 4×6</span>
        </div>
      </div>
      <span className={`api-status is-${status}`} role="status">
        <span className="dot" />
        {text}
      </span>
    </header>
  )
}
