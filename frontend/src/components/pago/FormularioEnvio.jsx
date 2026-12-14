import { Link } from 'react-router-dom'
import { lazy, Suspense } from 'react'
import { direccionParaMapa } from '../../service/geocodificacion.js'
import CampoFormulario from './CampoFormulario.jsx'
import { regionesChile } from '../../data/regionesChile.js'
import {
  botonPrincipal,
  filaCampos,
  formularioCheckout,
  resumenVacio,
  tarjetaCheckoutClara,
  tituloTarjeta,
} from '../../styles/clases.js'

const MapaDireccion = lazy(() => import('./MapaDireccion.jsx'))

const camposContacto = [
  { name: 'nombre', label: 'Nombre completo', placeholder: 'Ej: María José Pérez' },
  { name: 'rut', label: 'RUT', placeholder: '12.345.678-5' },
  { name: 'telefono', label: 'Teléfono', type: 'tel', placeholder: '+56 9 1234 5678' },
  { name: 'correo', label: 'Correo electrónico', type: 'email', placeholder: 'nombre@correo.com' },
]

export default function FormularioEnvio({ formulario, errores, carritoVacio, onCambio, onSubmit }) {
  const regiones = Object.keys(regionesChile)
  const comunasDisponibles = regionesChile[formulario.region] || []
  const calle = direccionParaMapa(formulario.direccion)

  return (
    <section className={tarjetaCheckoutClara}>
      <h2 className={tituloTarjeta}>Datos de envío</h2>

      <form className={formularioCheckout} onSubmit={onSubmit} noValidate>
        {camposContacto.map(({ name, ...campo }) => (
          <CampoFormulario key={name} id={name} name={name} {...campo}
            value={formulario[name]} onChange={onCambio} error={errores[name]} />
        ))}
        <CampoFormulario
          id="direccion"
          name="direccion"
          label="Dirección"
          value={formulario.direccion}
          onChange={onCambio}
          placeholder="Calle, número, depto."
          error={errores.direccion}
        />
        <CampoFormulario
          id="referencias"
          name="referencias"
          label="Departamento, condominio u otras referencias (opcional)"
          value={formulario.referencias}
          onChange={onCambio}
          placeholder="Ej.: Departamento 402, torre B, portón azul"
        />

        <div className={filaCampos}>
          <CampoFormulario
            id="region"
            name="region"
            label="Región"
            value={formulario.region}
            onChange={onCambio}
            error={errores.region}
          >
            {regiones.map((region) => (
              <option key={region} value={region}>
                {region}
              </option>
            ))}
          </CampoFormulario>

          <CampoFormulario
            id="comuna"
            name="comuna"
            label="Comuna"
            value={formulario.comuna}
            onChange={onCambio}
            error={errores.comuna}
          >
            {comunasDisponibles.map((comuna) => (
              <option key={comuna} value={comuna}>
                {comuna}
              </option>
            ))}
          </CampoFormulario>
        </div>

        {calle.length >= 5 && formulario.comuna && (
          <Suspense fallback={<p>Cargando mapa…</p>}>
            <MapaDireccion key={JSON.stringify([calle, formulario.comuna, formulario.region])}
              direccion={calle} comuna={formulario.comuna} region={formulario.region} />
          </Suspense>
        )}
        <button type="submit" className={botonPrincipal} disabled={carritoVacio}>
          Continuar
        </button>

        {carritoVacio && (
          <p className={resumenVacio} role="status">
            Agrega productos al carrito antes de continuar. <Link to="/productos">Ver catálogo</Link>
          </p>
        )}
      </form>
    </section>
  )
}
