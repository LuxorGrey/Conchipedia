import { render, screen } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { MemoryRouter } from 'react-router-dom'
import { expect, test, vi } from 'vitest'
import { HomePage } from '../../features/home/HomePage'

vi.mock('../../features/library/useLibrary', () => ({
  useLibrary: () => ({ data: [] })
}))

test('muestra la entrada principal en español', () => {
  render(
    <QueryClientProvider
      client={
        new QueryClient({ defaultOptions: { queries: { retry: false } } })
      }
    >
      <MemoryRouter>
        <HomePage />
      </MemoryRouter>
    </QueryClientProvider>
  )
  expect(
    screen.getByRole('heading', { name: 'Lo último en tu biblioteca' })
  ).toBeInTheDocument()
  expect(screen.getByRole('link', { name: /Buscar qué ver/ })).toHaveAttribute(
    'href',
    '/buscar'
  )
})
