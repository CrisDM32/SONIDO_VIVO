import { useState } from 'react'
import { agregarAlCarrito, obtenerCarrito } from '../../utils/carrito.js'
import { botonCarrito } from '../../styles/clases.js'

export default function BotonAgregarProducto({ producto, clase = '', texto = 'Añadir al carrito' }) {
  const [cantidad, setCantidad] = useState(() =>
    obtenerCarrito().find((item) => item.id === producto.id)?.cantidad ?? 0
  )
  const [agregado, setAgregado] = useState(false)
  const agotado = !producto.disponible || !(producto.stock > 0)
  const alLimite = cantidad >= producto.stock

  function agregar() {
    const carrito = agregarAlCarrito(producto)
    setCantidad(carrito.find((item) => item.id === producto.id)?.cantidad ?? 0)
    setAgregado(true)
    setTimeout(() => setAgregado(false), 1000)
  }

  return (
    <button
      type="button"
      className={`${botonCarrito} ${clase} disabled:cursor-not-allowed disabled:opacity-50`}
      disabled={agotado || alLimite}
      onClick={agregar}
    >
      {agotado ? 'Agotado' : alLimite ? 'Stock máximo en el carrito' : agregado ? '¡Agregado! ✓' : texto}
    </button>
  )
}