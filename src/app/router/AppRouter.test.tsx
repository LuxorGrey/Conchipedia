import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { expect, test, vi } from 'vitest'
import { HomePage } from '../../features/home/HomePage'

vi.mock('../../features/library/useLibrary', () => ({
  useLibrary: () => ({ data: [] })
}))

test('muestra la entrada principal en español', () => {
  render(
    <MemoryRouter>
      <HomePage />
    </MemoryRouter>
  )
  expect(
    screen.getByRole('heading', { name: 'Lo último en tu biblioteca' })
  ).toBeInTheDocument()
  expect(
    screen.getByRole('link', { name: /Buscar algo para ver/ })
  ).toHaveAttribute('href', '/buscar')
})
