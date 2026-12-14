import { useEffect, useState } from 'react'
import { listarPedidos } from '../../service/adminService.js'
import { formatearPrecioCLP } from '../../utils/carrito.js'
import { tarjetaClara } from '../../styles/clases.js'

function resumenDelMes(pedidos, ahora = new Date()) {
  const mes = pedidos.filter((pedido) => {
    const fecha = new Date(pedido.fecha)
    return pedido.estado !== 'Cancelado'
      && !Number.isNaN(fecha.getTime())
      && fecha.getFullYear() === ahora.getFullYear()
      && fecha.getMonth() === ahora.getMonth()
  })
  mes.sort((a, b) => new Date(b.fecha) - new Date(a.fecha))
  const total = mes.reduce((suma, pedido) => suma + (Number(pedido.total) || 0), 0)
  return {
    pedidos: mes.length,
    total,
    promedio: mes.length ? Math.round(total / mes.length) : 0,
    detalle: mes,
  }
}

const metricas = [
  { clave: 'total', etiqueta: 'Total vendido' },
  { clave: 'pedidos', etiqueta: 'Pedidos del mes' },
  { clave: 'promedio', etiqueta: 'Venta promedio por pedido' },
]

export default function AdminVentas({ onError }) {
  const [pedidos, setPedidos] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let vigente = true
    listarPedidos()
      .then((datos) => {
        if (vigente) setPedidos(datos)
      })
      .catch((fallo) => {
        if (vigente) setError(onError(fallo))
      })
    return () => { vigente = false }
  }, [onError])

  if (error) return <p role="alert">{error}</p>
  if (!pedidos) return <p role="status">Cargando ventas…</p>

  const resumen = resumenDelMes(pedidos)
  const mesActual = new Intl.DateTimeFormat('es-CL', { month: 'long', year: 'numeric' }).format(new Date())

  return (
    <section aria-label="Consolidado de ventas" className="grid gap-4">
      <h2 className="m-0 text-center text-2xl capitalize">{mesActual}</h2>
      <dl className="grid grid-cols-3 gap-4 mobile:grid-cols-1">
        {metricas.map(({ clave, etiqueta }) => (
          <div key={clave} className={`${tarjetaClara} grid content-center gap-2 p-5 text-center`}>
            <dt className="text-sm text-[#555]">{etiqueta}</dt>
            <dd className="m-0 text-2xl font-bold">
              {clave === 'pedidos' ? resumen[clave] : formatearPrecioCLP(resumen[clave])}
            </dd>
          </div>
        ))}
      </dl>
      {resumen.pedidos === 0 ? (
        <p className={`${tarjetaClara} m-0 p-5 text-center`}>No hay ventas registradas este mes.</p>
      ) : (
        <section aria-label="Detalle de ventas del mes" className="grid gap-3">
          <h3 className="m-0 text-xl">Detalle de ventas</h3>
          <ul className="m-0 grid list-none gap-3 p-0">
            {resumen.detalle.map((pedido) => (
              <li key={pedido.referencia} className={`${tarjetaClara} p-4`}>
                <details>
                  <summary className="flex cursor-pointer flex-wrap items-center justify-between gap-3 font-semibold">
                    <span>{pedido.numero}</span>
                    <span>{new Date(pedido.fecha).toLocaleString('es-CL')}</span>
                    <span>{pedido.estado}</span>
                    <span>{formatearPrecioCLP(pedido.total)}</span>
                  </summary>
                  <ul aria-label={`Productos de ${pedido.numero}`} className="mt-3 grid gap-2 border-t border-[rgb(18_18_18/14%)] pt-3">
                    {pedido.items.map((item) => (
                      <li key={item.id} className="flex flex-wrap justify-between gap-2">
                        <span>{item.nombre} × {item.cantidad}</span>
                        <span>{formatearPrecioCLP(item.precio * item.cantidad)}</span>
                      </li>
                    ))}
                  </ul>
                </details>
              </li>
            ))}
          </ul>
        </section>
      )}
      <p className="m-0 text-center text-sm text-[#555]">
        Los pedidos cancelados no se incluyen en las ventas.
      </p>
    </section>
  )
}
