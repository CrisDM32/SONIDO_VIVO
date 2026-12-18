import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import MapaDireccion from '../../components/pago/MapaDireccion.jsx'
import { direccionParaMapa, ubicarDireccion } from '../../service/geocodificacion.js'

const punto = {
  properties: { countrycode: 'CL', city: 'Santiago', type: 'house', street: 'Moneda', housenumber: '970' },
  geometry: { type: 'Point', coordinates: [-70.6503, -33.4421] },
}

function responder(features) {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => ({ features }) }))
}

afterEach(() => { cleanup(); vi.unstubAllGlobals() })

test('busca la dirección de envío y muestra un pin con la calle y el número encontrados', async () => {
  responder([punto])
  render(<MapaDireccion direccion="Moneda 970" comuna="Santiago" region="Región Metropolitana" />)
  expect(await screen.findByAltText('Moneda 970, Santiago', {}, { timeout: 4000 })).toBeTruthy()
  expect(fetch.mock.calls[0][0].searchParams.get('countrycode')).toBe('CL')
  expect(fetch.mock.calls[0][0].searchParams.get('q')).toContain('Moneda 970, Santiago, Región Metropolitana')
})

test('descarta otra comuna y distingue una coincidencia aproximada de calle', async () => {
  responder([punto])
  expect(await ubicarDireccion('Moneda 970', 'Maipú', 'Región Metropolitana')).toBeNull()
  responder([{ ...punto, properties: { ...punto.properties, type: 'street', housenumber: undefined } }])
  expect((await ubicarDireccion('Moneda 970', 'Santiago', 'Región Metropolitana')).exacta).toBe(false)
  expect(direccionParaMapa('Moneda, 970, depto. 8')).toBe('Moneda 970')
})

test('busca por calle y comuna cuando Photon devuelve solo la ciudad y distingue la sugerencia del número solicitado', async () => {
  responder([])
  fetch.mockResolvedValueOnce({ ok: true, json: async () => ({ features: [] }) })
    .mockResolvedValueOnce({ ok: true, json: async () => ({ features: [{
      ...punto, properties: { name: 'Nirvilo', type: 'street', countrycode: 'CL', city: 'Viña del Mar' },
    }] }) })
  const resultado = await ubicarDireccion('Nirivilo 689', 'Viña del Mar', 'Región de Valparaíso')
  expect(resultado).toMatchObject({ exacta: false, sugerida: true, etiqueta: 'Nirvilo, Viña del Mar' })
  const url = fetch.mock.calls[1][0]
  expect(url.pathname).toBe('/structured')
  expect(url.searchParams.get('street')).toBe('Nirivilo')
  expect(url.searchParams.get('housenumber')).toBe('689')
})
