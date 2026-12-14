import { Rutas } from './endpoints.js'

export async function consultarProductos() {
  const respuesta = await fetch(Rutas.productos)
  if (!respuesta.ok) throw new Error(`Error HTTP ${respuesta.status}`)
  return respuesta.json()
}