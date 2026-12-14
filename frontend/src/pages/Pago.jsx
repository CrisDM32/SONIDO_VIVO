import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { calcularTotalCarrito, obtenerCarrito } from '../utils/carrito.js'
import { useSesion } from '../hooks/useSesion.js'
import { obtenerPerfil } from '../utils/perfil.js'
import { Rutas } from '../service/endpoints.js'
import { validarEnvio } from '../utils/validacionEnvio.js'
import { regionesChile } from '../data/regionesChile.js'
import FormularioEnvio from '../components/pago/FormularioEnvio.jsx'
import ResumenPedido from '../components/pago/ResumenPedido.jsx'
import { contenedorCheckout, layoutCheckoutDos, tituloPagina } from '../styles/clases.js'

const ENVIO_KEY = 'sv_datos_envio_pendientes'

export default function Pago() {
  const { usuario, token } = useSesion()
  return usuario
    ? <EnvioConCuenta key={token} token={token} usuario={usuario} />
    : <DatosEnvio />
}

function EnvioConCuenta({ token, usuario }) {
  const [cuenta, setCuenta] = useState(null)
  const [fallo, setFallo] = useState(false)

  useEffect(() => {
    const controlador = new AbortController()
    fetch(Rutas.cuenta, { headers: { Authorization: `Bearer ${token}` }, signal: controlador.signal })
      .then((respuesta) => {
        if (!respuesta.ok) throw new Error()
        return respuesta.json()
      })
      .then(setCuenta)
      .catch(() => { if (!controlador.signal.aborted) setFallo(true) })
    return () => controlador.abort()
  }, [token])

  if (!cuenta && !fallo) return <main className={contenedorCheckout}><p role="status">Cargando tus datos de envío…</p></main>
  return <DatosEnvio usuario={cuenta ?? usuario} fallo={fallo} />
}

function DatosEnvio({ usuario, fallo }) {
  const navigate = useNavigate()
  const [formulario, setFormulario] = useState(() => {
    const perfil = usuario ? obtenerPerfil(usuario.correo) : {}

    return {
      nombre: usuario?.nombre ?? '',
      rut: usuario?.rut ?? '',
      correo: usuario?.correo ?? '',
      telefono: usuario?.telefono || perfil.telefono || '',
      direccion: perfil.direccion ?? '',
      referencias: '',
      region: perfil.region ?? 'Región Metropolitana',
      comuna: perfil.comuna ?? 'Santiago',
    }
  })
  const [errores, setErrores] = useState({})

  const carrito = useMemo(() => obtenerCarrito(), [])
  const total = calcularTotalCarrito(carrito)

  function handleCambio(evento) {
    const { name, value } = evento.target
    setFormulario((anterior) => {
      const estado = { ...anterior, [name]: value }

      if (name === 'region') {
        estado.comuna = (regionesChile[value] || [])[0] || ''
      }

      return estado
    })
  }

  function handleSubmit(evento) {
    evento.preventDefault()

    if (carrito.length === 0) return

    const nuevosErrores = validarEnvio(formulario)
    setErrores(nuevosErrores)

    if (Object.keys(nuevosErrores).length > 0) return

    localStorage.setItem(ENVIO_KEY, JSON.stringify({
      nombre: formulario.nombre,
      rut: formulario.rut,
      correo: formulario.correo,
      telefono: formulario.telefono,
      direccion: formulario.direccion,
      referencias: formulario.referencias.trim(),
      region: formulario.region,
      comuna: formulario.comuna,
    }))
    navigate('/pago-tarjeta')
  }

  return (
    <main className={contenedorCheckout}>
      <h1 className={tituloPagina}>Datos de envío</h1>

      {fallo && <p role="alert">No se pudieron cargar todos los datos de tu cuenta. Completa los campos pendientes.</p>}
      <div className={layoutCheckoutDos}>
        <FormularioEnvio
          formulario={formulario}
          errores={errores}
          carritoVacio={carrito.length === 0}
          onCambio={handleCambio}
          onSubmit={handleSubmit}
        />

        <ResumenPedido carrito={carrito} total={total} />
      </div>
    </main>
  )
}
