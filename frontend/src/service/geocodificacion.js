function normalizar(texto = '') {
  return String(texto ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toLowerCase().replace(/[’']/g, '').replace(/\s+/g, ' ').trim()
}

// El departamento o piso no cambia el punto de acceso al edificio.
export function direccionParaMapa(direccion) {
  return direccion.replace(/,\s*(?=#?\d+[a-z]?\s*(?:,|$))/i, ' ')
    .split(/,|\b(?:depto|departamento|dpto|piso|oficina)\b/i)[0].trim()
}

function nombreCalle(texto) {
  return normalizar(texto).replace(/^(?:av\.?|avda\.?|avenida|calle|pasaje|pje\.?)\s+/, '')
}

// Una diferencia de una letra permite sugerir la calle, nunca confirmar el domicilio.
function difiereUnaLetra(a, b) {
  if (Math.min(a.length, b.length) < 5 || Math.abs(a.length - b.length) > 1) return false
  let i = 0
  while (i < a.length && a[i] === b[i]) i++
  return a.slice(i + Number(a.length >= b.length)) === b.slice(i + Number(b.length >= a.length))
}

async function buscar(url, parametros, signal) {
  url.search = new URLSearchParams({ ...parametros, countrycode: 'CL', limit: '6' })
  const respuesta = await fetch(url, { signal, referrerPolicy: 'strict-origin' })
  if (!respuesta.ok) throw new Error('No se pudo consultar el mapa')
  const { features } = await respuesta.json()
  return features
}

function elegirPunto(features, calle, numero, comuna, permitirSugerencia) {
  let aproximada = null
  let sugerencia = null
  for (const { properties: p, geometry } of features) {
    const [lon, lat] = geometry?.coordinates ?? []
    if (geometry?.type !== 'Point' || !Number.isFinite(lat) || !Number.isFinite(lon)) continue
    if (normalizar(p.countrycode) !== 'cl' || ![p.city, p.district, p.locality]
      .some(lugar => normalizar(lugar).replace(/^comuna de /, '') === normalizar(comuna))) continue
    const via = p.street || (p.type === 'street' ? p.name : '')
    if (!via) continue
    const nombre = nombreCalle(via)
    if (nombre !== calle) {
      if (permitirSugerencia && p.type === 'street' && !sugerencia && difiereUnaLetra(nombre, calle)) {
        sugerencia = { lat, lon, etiqueta: `${via}, ${comuna}`, exacta: false, sugerida: true }
      }
      continue
    }
    if (numero && normalizar(p.housenumber) === normalizar(numero)) {
      return { lat, lon, etiqueta: `${via} ${p.housenumber}, ${comuna}`, exacta: true }
    }
    if (p.type === 'street' && !aproximada) aproximada = { lat, lon, etiqueta: `${via}, ${comuna}`, exacta: false }
  }
  return aproximada ?? sugerencia
}

export async function ubicarDireccion(direccion, comuna, region, signal) {
  const api = new URL(import.meta.env.VITE_PHOTON_URL || 'https://photon.komoot.io/api/')
  const numero = direccion.match(/(?:\s+(?:n[°º.]?\s*|#\s*)?|#)(\d+[a-z]?)$/i)
  const via = (numero ? direccion.slice(0, numero.index) : direccion).trim()
  const calle = nombreCalle(via)
  const altura = numero?.[1]
  const libres = await buscar(api, { q: [direccion, comuna, region, 'Chile'].join(', ') }, signal)
  const inicial = elegirPunto(libres, calle, altura, comuna, false)
  if (inicial?.exacta || (!altura && inicial)) return inicial
  const parametros = { street: via, city: comuna }
  if (altura) parametros.housenumber = altura
  const estructurada = new URL('../structured', api.href.replace(/\?.*$/, '').replace(/\/?$/, '/'))
  const candidatos = await buscar(estructurada, parametros, signal)
  const alternativo = elegirPunto(candidatos, calle, altura, comuna, true)
  return alternativo?.exacta ? alternativo : inicial ?? alternativo
}
