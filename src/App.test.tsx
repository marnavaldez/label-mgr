import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import App from './App'

const TEMPLATES = [
  {
    id: 'ml-agency',
    name: 'Mercado Libre · Retiro en agencia',
    description: 'Las 4 secciones',
    regions: [{ id: 'sender', label: 'Remitente', x: 0.05, y: 0.16, w: 0.43, h: 0.25 }],
  },
]

function mockApi() {
  const fetchMock = vi.fn(async (url: string) => {
    if (url.endsWith('/version')) return new Response(JSON.stringify({ version: '1.1.0' }))
    if (url.endsWith('/templates')) return new Response(JSON.stringify(TEMPLATES))
    if (url.endsWith('/pdf/preview')) return new Response('png', { headers: { 'Content-Type': 'image/png' } })
    return new Response('{}', { status: 404 })
  })
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

beforeEach(() => {
  localStorage.clear()
  URL.createObjectURL = vi.fn(() => 'blob:page')
  URL.revokeObjectURL = vi.fn()
})

afterEach(() => {
  vi.unstubAllGlobals()
})

test('shows the API version once it loads', async () => {
  mockApi()

  render(<App />)

  expect(await screen.findByText('API v1.1.0')).toBeInTheDocument()
  expect(screen.getByText('Arrastra aquí el PDF de tu etiqueta')).toBeInTheDocument()
})

test('shows when the API is down', async () => {
  vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')))

  render(<App />)

  expect(await screen.findByText('API sin conexión', {}, { timeout: 3000 })).toBeInTheDocument()
})

test('rejects files that are not PDF', async () => {
  mockApi()
  render(<App />)

  const input = screen.getByTestId('file-input')
  await userEvent.upload(input, new File(['x'], 'photo.png', { type: 'image/png' }), {
    applyAccept: false,
  })

  expect(await screen.findByRole('alert')).toHaveTextContent('"photo.png" no es un PDF.')
})

test('opens the editor with the template regions after uploading a PDF', async () => {
  const fetchMock = mockApi()
  render(<App />)

  const input = screen.getByTestId('file-input')
  await userEvent.upload(input, new File(['%PDF-1.4'], 'envio.pdf', { type: 'application/pdf' }))

  expect(await screen.findByText('envio.pdf')).toBeInTheDocument()
  expect(fetchMock).toHaveBeenCalledWith('/api/v1/parser/pdf/preview', expect.anything())
  expect(await screen.findAllByTestId('region')).toHaveLength(1)
  expect(screen.getByLabelText('Nombre de la región 1')).toHaveValue('Remitente')
  expect(screen.getByRole('button', { name: /Descargar PNG/ })).toBeEnabled()
})
