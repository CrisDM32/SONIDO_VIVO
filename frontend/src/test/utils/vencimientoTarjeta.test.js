import { describe, expect, it } from 'vitest'
import { validarPagoTarjeta } from '../../utils/validacionPagoTarjeta.js'

describe('Vencimiento de la tarjeta al cambiar de año', () => {
  const hoy = new Date(2030, 0, 15)
  const tarjeta = {
    nombreTitular: 'Ana Demo',
    numeroTarjeta: '4111 1111 1111 1111',
    ccv: '123',
  }

  it('rechaza diciembre del año anterior', () => {
    const errores = validarPagoTarjeta({ ...tarjeta, fechaVencimiento: '2029-12' }, hoy)
    expect(errores.fechaVencimiento).toBe('La tarjeta está vencida.')
  })

  it('acepta enero durante todo el mes de vencimiento', () => {
    const errores = validarPagoTarjeta({ ...tarjeta, fechaVencimiento: '2030-01' }, hoy)
    expect(errores).toEqual({})
  })
})
