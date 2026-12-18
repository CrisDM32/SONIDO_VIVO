import { Link, useParams } from 'react-router-dom'
import { useProductos } from '../hooks/useProductos.jsx'
import GaleriaProducto from '../components/producto/GaleriaProducto.jsx'
import { referenciaDeFoto } from '../data/fotosProductos.js'
import InfoProducto from '../components/producto/InfoProducto.jsx'
import BotonAgregarProducto from '../components/producto/BotonAgregarProducto.jsx'
import ProductoNoEncontrado from '../components/producto/ProductoNoEncontrado.jsx'
import { contenedorAncho } from '../styles/clases.js'

export default function Producto() {
  const { id: idParam } = useParams()
  const id = Number(idParam)
  const { productos, estado } = useProductos()
  const producto = productos.find((p) => p.id === id)

  if (estado === 'LOADING') {
    return (
      <main className={contenedorAncho}>
        <p role="status">Cargando producto...</p>
      </main>
    )
  }

  if (estado === 'ERROR') {
    return (
      <main className={contenedorAncho}>
        <p role="alert">No se ha podido cargar el producto.</p>
      </main>
    )
  }

  if (!producto) {
    return (
      <main className={contenedorAncho}>
        <ProductoNoEncontrado />
      </main>
    )
  }

  return (
    <main className={contenedorAncho}>
      <Link className="mb-4 inline-block font-semibold text-ink underline" to="/productos">← Volver a productos</Link>

      <article className="grid grid-cols-[1fr_1fr] gap-8 rounded-[10px] bg-button p-8 text-paper mobile:grid-cols-[1fr] mobile:gap-5 mobile:p-5">
        <div>
          <GaleriaProducto
            imagenes={producto.imagenes}
            nombre={producto.nombre}
            icono={producto.icono}
          />
          {referenciaDeFoto(producto) && <p className="mt-2 text-sm">Imagen referencial.</p>}
        </div>

        <div className="flex flex-col items-start gap-3">
          <InfoProducto producto={producto} />
          <BotonAgregarProducto key={id} producto={producto} clase="mt-2" />
        </div>
      </article>
    </main>
  )
}
