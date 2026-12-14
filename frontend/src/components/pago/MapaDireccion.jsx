import { useEffect, useRef, useState } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import iconUrl from 'leaflet/dist/images/marker-icon.png'
import iconRetinaUrl from 'leaflet/dist/images/marker-icon-2x.png'
import shadowUrl from 'leaflet/dist/images/marker-shadow.png'
import { ubicarDireccion } from '../../service/geocodificacion.js'

const pin = L.icon({ iconUrl, iconRetinaUrl, shadowUrl, iconSize: [25, 41], iconAnchor: [12, 41], shadowSize: [41, 41] })

function MapaConPin({ punto }) {
  const contenedor = useRef(null)
  useEffect(() => {
    const centro = [punto.lat, punto.lon]
    const mapa = L.map(contenedor.current, { scrollWheelZoom: false }).setView(centro, punto.exacta ? 17 : 15)
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(mapa)
    L.marker(centro, { icon: pin, alt: punto.etiqueta }).addTo(mapa)
    return () => mapa.remove()
  }, [punto])

  return (
    <figure className="m-0">
      <div ref={contenedor} aria-label="Mapa de la dirección de envío" className="relative z-0 h-64 w-full rounded-sv" />
      <figcaption>{punto.exacta ? punto.etiqueta : punto.sugerida
        ? `Posible coincidencia: ${punto.etiqueta}. El pin indica la calle; el número no está confirmado.`
        : `Ubicación aproximada de la calle: ${punto.etiqueta}. No se confirmó el número.`}</figcaption>
    </figure>
  )
}

export default function MapaDireccion({ direccion, comuna, region }) {
  const [resultado, setResultado] = useState(null)
  const [intento, setIntento] = useState(0)
  useEffect(() => {
    const controlador = new AbortController()
    const inicio = setTimeout(async () => {
      const limite = setTimeout(() => controlador.abort('timeout'), 10000)
      try {
        const punto = await ubicarDireccion(direccion, comuna, region, controlador.signal)
        if (!controlador.signal.aborted) setResultado({ punto })
      } catch {
        if (!controlador.signal.aborted || controlador.signal.reason === 'timeout') setResultado({ error: true })
      } finally {
        clearTimeout(limite)
      }
    }, 1200)
    return () => { clearTimeout(inicio); controlador.abort() }
  }, [direccion, comuna, region, intento])

  if (!resultado) return <p role="status">Buscando la dirección en el mapa…</p>
  if (resultado.error) return (
    <p role="status">El mapa no está disponible. <button type="button" className="underline"
      onClick={() => { setResultado(null); setIntento(intento + 1) }}>Reintentar</button></p>
  )
  if (!resultado.punto) return <p role="status">No encontramos la dirección en el mapa. Revisa la calle, el número y la comuna.</p>
  return <MapaConPin punto={resultado.punto} />
}
