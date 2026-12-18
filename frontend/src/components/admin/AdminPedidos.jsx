import { useEffect, useState } from 'react'
import { cambiarEstadoPedido, listarPedidos } from '../../service/adminService.js'
import { formatearPrecioCLP } from '../../utils/carrito.js'
import { botonPrincipal, campoInput, tarjetaClara } from '../../styles/clases.js'

function FilaPedido({ pedido, onActualizar, onError }) {
  const [nuevo, setNuevo] = useState(pedido.estado)
  const [guardando, setGuardando] = useState(false)
  const [mensaje, setMensaje] = useState('')

  async function guardar(evento) {
    evento.preventDefault()
    setGuardando(true)
    setMensaje('')
    try {
      onActualizar(await cambiarEstadoPedido(pedido.referencia, nuevo))
      setMensaje('Estado actualizado.')
    } catch (fallo) {
      setMensaje(onError(fallo))
    } finally {
      setGuardando(false)
    }
  }

  return (
    <li className={`${tarjetaClara} grid gap-2 p-4`}>
      <strong className="break-all">{pedido.numero}</strong>
      <p>{[pedido.fecha && new Date(pedido.fecha).toLocaleString('es-CL'),
        pedido.total != null && formatearPrecioCLP(pedido.total)].filter(Boolean).join(' · ')}</p>
      <p>Estado actual: {pedido.estado}</p>
      {pedido.siguientes.length > 0 && (
        <form onSubmit={guardar} className="flex flex-wrap items-center gap-2">
          <select className={`${campoInput(false)} !w-auto`} aria-label={`Estado de ${pedido.numero}`}
            value={nuevo} disabled={guardando} onChange={(e) => { setNuevo(e.target.value); setMensaje('') }}>
            {[pedido.estado, ...pedido.siguientes].map((estado) => <option key={estado}>{estado}</option>)}
          </select>
          <button className={botonPrincipal} disabled={guardando || nuevo === pedido.estado}>Guardar estado</button>
          {nuevo === 'Cancelado' && <span>Al cancelar se devolverán las unidades al stock.</span>}
        </form>
      )}
      {mensaje && <p role="status">{mensaje}</p>}
    </li>
  )
}

export default function AdminPedidos({ onError }) {
  const [pedidos, setPedidos] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let vigente = true
    listarPedidos().then((datos) => {
      if (vigente) setPedidos(datos)
    }).catch((fallo) => {
      if (vigente) setError(onError(fallo))
    })
    return () => { vigente = false }
  }, [onError])

  function actualizar(pedido) {
    setPedidos((anteriores) => anteriores.map((p) => p.referencia === pedido.referencia ? pedido : p))
  }

  if (error) return <p role="alert">{error}</p>
  if (!pedidos) return <p role="status">Cargando pedidos…</p>
  if (!pedidos.length) return <p>Aún no hay pedidos.</p>
  return (
    <ul aria-label="Gestión de pedidos" className="grid list-none gap-3 p-0">
      {pedidos.map((p) => <FilaPedido key={p.referencia} pedido={p} onActualizar={actualizar} onError={onError} />)}
    </ul>
  )
}