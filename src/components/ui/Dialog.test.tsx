import { StrictMode } from 'react'
import { render, screen } from '@testing-library/react'
import { expect, test, vi } from 'vitest'
import { Dialog } from './index'

test('mantiene abierto el formulario en React Strict Mode', () => {
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true
  }
  const onClose = vi.fn()
  render(
    <StrictMode>
      <Dialog open title="Añadir un título" onClose={onClose}>
        <input aria-label="Título" />
      </Dialog>
    </StrictMode>
  )
  expect(
    screen.getByRole('dialog', { name: 'Añadir un título' })
  ).toBeInTheDocument()
  expect(onClose).not.toHaveBeenCalled()
})
