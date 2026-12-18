const CARRITO_KEY = "sv_carrito";

export function obtenerCarrito() {
  const datos = localStorage.getItem(CARRITO_KEY);
  return datos ? JSON.parse(datos) : [];
}

export function guardarCarrito(carrito) {
  localStorage.setItem(CARRITO_KEY, JSON.stringify(carrito));
}

function limitarCantidad(cantidad, stock) {
  if (!Number.isInteger(stock) || stock <= 0) return 0;
  return Math.min(stock, Math.max(1, Math.trunc(cantidad) || 1));
}

export function ajustarAlStock(carrito, productos) {
  const porId = new Map(productos.map((producto) => [producto.id, producto]));
  return carrito.flatMap((item) => {
    const producto = porId.get(item.id);
    const cantidad = limitarCantidad(item.cantidad, producto?.stock);
    return producto?.disponible && cantidad ? [{ ...item, cantidad }] : [];
  });
}

export function agregarAlCarrito(producto) {
  const carrito = obtenerCarrito();
  if (!producto.disponible || !Number.isInteger(producto.stock) || producto.stock <= 0) return carrito;
  const yaExiste = carrito.some((item) => item.id === producto.id);

  const nuevoCarrito = yaExiste
    ? carrito.map((item) =>
        item.id === producto.id ? { ...item, cantidad: limitarCantidad(item.cantidad + 1, producto.stock) } : item
      )
    : [
        ...carrito,
        {
          id: producto.id,
          codigo: producto.codigo,
          nombre: producto.nombre,
          precio: producto.precio,
          icono: producto.icono,
          cantidad: 1,
        },
      ];

  guardarCarrito(nuevoCarrito);
  return nuevoCarrito;
}

export function actualizarCantidad(carritoActual, id, cantidad, stock) {
  const nuevaCantidad = limitarCantidad(cantidad, stock);
  if (!nuevaCantidad) return carritoActual;
  const nuevoCarrito = carritoActual.map((item) =>
    item.id === id ? { ...item, cantidad: nuevaCantidad } : item
  );
  guardarCarrito(nuevoCarrito);
  return nuevoCarrito;
}

export function eliminarDelCarrito(carritoActual, id) {
  const nuevoCarrito = carritoActual.filter((item) => item.id !== id);
  guardarCarrito(nuevoCarrito);
  return nuevoCarrito;
}

export function vaciarCarrito() {
  guardarCarrito([]);
  return [];
}

export function calcularTotalCarrito(carrito) {
  return carrito.reduce((total, item) => total + item.precio * item.cantidad, 0);
}

export function formatearPrecioCLP(valor) {
  return valor.toLocaleString("es-CL", { style: "currency", currency: "CLP" });
}
