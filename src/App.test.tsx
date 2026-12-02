import { render, screen } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import App from './App'

afterEach(() => {
  vi.unstubAllGlobals()
})

test('shows the API version once it loads', async () => {
  vi.stubGlobal(
    'fetch',
    vi.fn().mockResolvedValue(new Response(JSON.stringify({ version: '1.0.0' })))
  )

  render(<App />)

  expect(await screen.findByText('Version: 1.0.0')).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Upload' })).toBeDisabled()
})
