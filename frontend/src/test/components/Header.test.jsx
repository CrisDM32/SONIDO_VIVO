import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, expect, test } from 'vitest'
import { Header } from '../../components/generales/Header.jsx'

afterEach(cleanup)

test('el resaltado sigue la navegación entre Home, Productos y Contacto', async () => {
  const user = userEvent.setup()
  render(<MemoryRouter><Header /></MemoryRouter>)
  const nav = within(screen.getByRole('navigation'))
  expect(nav.getByRole('link', { current: 'page' }).textContent).toBe('Home')
  await user.click(nav.getByRole('link', { name: 'Productos' }))
  expect(nav.getByRole('link', { current: 'location' }).textContent).toBe('Productos')
  expect(nav.queryByRole('link', { current: 'page' })).toBeNull()
  await user.click(nav.getByRole('link', { name: 'Contacto' }))
  expect(nav.getByRole('link', { current: 'page' }).textContent).toBe('Contacto')
  expect(nav.queryByRole('link', { current: 'location' })).toBeNull()
})

test.each(['/productos/accesorios', '/producto/7'])('Productos sigue activo al abrir %s', (ruta) => {
  render(<MemoryRouter initialEntries={[ruta]}><Header /></MemoryRouter>)
  expect(screen.getByRole('link', { name: 'Productos', current: 'location' })).toBeTruthy()
})
