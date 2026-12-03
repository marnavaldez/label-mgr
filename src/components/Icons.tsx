import type { SVGProps } from 'react'

const base = {
  width: 18,
  height: 18,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
}

type P = SVGProps<SVGSVGElement>

export const IconUpload = (p: P) => (
  <svg {...base} {...p}><path d="M12 16V4m0 0-4 4m4-4 4 4M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3" /></svg>
)
export const IconDownload = (p: P) => (
  <svg {...base} {...p}><path d="M12 4v12m0 0-4-4m4 4 4-4M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3" /></svg>
)
export const IconPrint = (p: P) => (
  <svg {...base} {...p}><path d="M7 9V3h10v6M7 17H5a1 1 0 0 1-1-1v-6a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1h-2M7 14h10v7H7z" /></svg>
)
export const IconUp = (p: P) => (
  <svg {...base} {...p}><path d="m6 15 6-6 6 6" /></svg>
)
export const IconDown = (p: P) => (
  <svg {...base} {...p}><path d="m6 9 6 6 6-6" /></svg>
)
export const IconTrash = (p: P) => (
  <svg {...base} {...p}><path d="M4 7h16M10 11v6m4-6v6M6 7l1 13h10l1-13M9 7V4h6v3" /></svg>
)
export const IconEye = (p: P) => (
  <svg {...base} {...p}><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></svg>
)
export const IconEyeOff = (p: P) => (
  <svg {...base} {...p}><path d="M3 3l18 18M10.6 5.1A10 10 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3.2 4.1M6.6 6.6A17 17 0 0 0 2 12s3.5 7 10 7a9.7 9.7 0 0 0 5.4-1.6M9.9 9.9a3 3 0 0 0 4.2 4.2" /></svg>
)
export const IconFile = (p: P) => (
  <svg {...base} {...p}><path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8z" /><path d="M14 3v5h5" /></svg>
)
export const IconLogo = (p: P) => (
  <svg width={28} height={28} viewBox="0 0 28 28" aria-hidden {...p}>
    <rect x="2" y="2" width="24" height="24" rx="6" fill="#ffd400" />
    <rect x="8" y="6.5" width="12" height="15" rx="1.5" fill="none" stroke="#1d2129" strokeWidth="1.8" />
    <path d="M10.5 10h7M10.5 13h4.5" stroke="#1d2129" strokeWidth="1.8" strokeLinecap="round" />
    <path d="M5 17.5h18" stroke="#1d2129" strokeWidth="1.6" strokeDasharray="2 2" />
  </svg>
)
