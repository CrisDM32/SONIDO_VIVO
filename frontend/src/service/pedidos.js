import { Rutas } from './endpoints.js'

const PENDIENTE = 'sv_confirmacion_pendiente'

function nuevaReferencia() {
  if (crypto.randomUUID) return crypto.randomUUID()
  // getRandomValues también está disponible en instalaciones servidas por HTTP.
  const bytes = crypto.getRandomValues(new Uint8Array(16))
  bytes[6] = (bytes[6] & 15) | 64
  bytes[8] = (bytes[8] & 63) | 128
  const hex = Array.from(bytes, (n) => n.toString(16).padStart(2, '0')).join('')
  return [hex.slice(0, 8), hex.slice(8, 12), hex.slice(12, 16), hex.slice(16, 20), hex.slice(20)].join('-')
}

function conFechaLocal(pedido) {
  return { ...pedido, fecha: new Date(pedido.fecha).toLocaleString('es-CL') }
}

export async function consultarMisPedidos(token) {
  const respuesta = await fetch(Rutas.pedidos, { headers: { Authorization: `Bearer ${token}` } })
  if (!respuesta.ok) throw new Error('No se pudo cargar el historial')
  return (await respuesta.json()).map(conFechaLocal)
}

export async function confirmarPedido(carrito, token, correo) {
  const items = carrito.map(({ id, cantidad }) => ({ id, cantidad }))
  const anterior = JSON.parse(localStorage.getItem(PENDIENTE) || 'null')
  const solicitud = anterior && anterior.correo === correo && JSON.stringify(anterior.items) === JSON.stringify(items)
    ? { referencia: anterior.referencia, items }
    : { referencia: nuevaReferencia(), items }

  // Si se pierde la respuesta, el siguiente intento reutiliza la misma referencia.
  localStorage.setItem(PENDIENTE, JSON.stringify({ ...solicitud, correo }))
  const respuesta = await fetch(Rutas.pedidos, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
    body: JSON.stringify(solicitud),
  })
  if (respuesta.status === 409) return false
  if (token && respuesta.status === 200) return conFechaLocal(await respuesta.json())
  if (token || respuesta.status !== 204) throw new Error('No se pudo confirmar el pedido')
  return { numero: `SV-${solicitud.referencia}`, estado: 'Procesando' }
}

export function finalizarConfirmacion() {
  localStorage.removeItem(PENDIENTE)
}