import { useEffect, useState } from "react";
import {
  obtenerCarrito,
  ajustarAlStock,
  guardarCarrito,
  actualizarCantidad,
  eliminarDelCarrito,
  vaciarCarrito,
  calcularTotalCarrito,
} from "../utils/carrito.js";
import { consultarProductos } from "../service/catalogo.js";
import CarritoLista from "../components/carrito/Lista.jsx";
import CarritoResumen from "../components/carrito/Resumen.jsx";
import { contenedorAncho, tituloPagina } from "../styles/clases.js";

export default function Carrito() {
  const [carrito, setCarrito] = useState(() => obtenerCarrito());

  const [stocks, setStocks] = useState(null);
  const [aviso, setAviso] = useState("");

  useEffect(() => {
    let vigente = true;
    if (!obtenerCarrito().length) return;
    consultarProductos().then((productos) => {
      if (!vigente) return;
      const anterior = obtenerCarrito();
      const ajustado = ajustarAlStock(anterior, productos);
      if (JSON.stringify(ajustado) !== JSON.stringify(anterior)) {
        guardarCarrito(ajustado);
        setAviso("Actualizamos las cantidades de tu carrito según el stock disponible.");
      }
      setCarrito(ajustado);
      setStocks(new Map(productos.map((p) => [p.id, p.stock])));
    }).catch(() => {
      if (vigente) setAviso("No se pudo verificar el stock. Vuelve a cargar el carrito para continuar.");
    });
    return () => { vigente = false; };
  }, []);

  function handleCantidad(id, cantidad) {
    setCarrito(actualizarCantidad(carrito, id, cantidad, stocks?.get(id)));
  }

  function handleEliminar(id) {
    setCarrito(eliminarDelCarrito(carrito, id));
  }

  function handleVaciar() {
    setCarrito(vaciarCarrito());
  }

  const total = calcularTotalCarrito(carrito);
  const carritoVacio = carrito.length === 0;

  return (
    <main className={contenedorAncho}>
      <h1 className={tituloPagina}>Mi carrito</h1>
      {aviso && <p role="status">{aviso}</p>}
      <CarritoLista
        stocks={stocks}
        carrito={carrito}
        onCantidad={handleCantidad}
        onEliminar={handleEliminar}
      />
      <CarritoResumen
        total={total}
        carritoVacio={carritoVacio || !stocks}
        onVaciar={handleVaciar}
      />
    </main>
  );
}
