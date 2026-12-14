package cl.sonidovivo.productos.service;

import java.util.ArrayList;
import java.util.List;
import java.util.TreeMap;
import java.util.UUID;
import jakarta.persistence.LockModeType;
import cl.sonidovivo.productos.model.EstadoPedido;
import cl.sonidovivo.productos.exception.RecursoNoEncontradoException;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import cl.sonidovivo.productos.dto.PedidoRequest;
import cl.sonidovivo.productos.dto.PedidoResponse;
import cl.sonidovivo.productos.exception.CredencialesInvalidasException;
import cl.sonidovivo.productos.model.LineaPedido;
import cl.sonidovivo.productos.repository.UsuarioRepository;
import cl.sonidovivo.productos.exception.DatoInvalidoException;
import cl.sonidovivo.productos.exception.ReglaNegocioException;
import cl.sonidovivo.productos.model.PedidoConfirmado;
import cl.sonidovivo.productos.model.Producto;
import cl.sonidovivo.productos.repository.ProductoRepository;
import jakarta.persistence.EntityManager;

@Service
public class PedidoService {
	private final ProductoRepository productos;
	private final EntityManager entidades;
	private final UsuarioRepository usuarios;

	public PedidoService(ProductoRepository productos, EntityManager entidades, UsuarioRepository usuarios) {
		this.usuarios = usuarios;
		this.productos = productos;
		this.entidades = entidades;
	}

	@Transactional
	public PedidoResponse confirmar(PedidoRequest pedido, String correo) {
		var usuario = correo == null ? null : usuarios.findByCorreo(correo).orElseThrow(CredencialesInvalidasException::new);
		var cantidades = new TreeMap<Long, Integer>();
		for (var item : pedido.items()) {
			if (cantidades.put(item.id(), item.cantidad()) != null) {
				throw new DatoInvalidoException("items", "Hay un producto repetido en el pedido");
			}
		}

		// Todos los pedidos bloquean las filas en el mismo orden antes de comprobar el stock.
		var seleccion = productos.bloquearPorIds(cantidades.keySet());
		String detalle = cantidades.toString();
		var confirmado = entidades.find(PedidoConfirmado.class, pedido.referencia());
		if (confirmado != null) {
			if (!confirmado.coincide(detalle, usuario)) {
				throw new ReglaNegocioException("La referencia ya corresponde a otro pedido");
			}
			return usuario == null ? null : confirmado.resumen();
		}
		if (seleccion.size() != cantidades.size()) {
			throw new ReglaNegocioException("Un producto del carrito ya no está disponible");
		}
		var items = new ArrayList<LineaPedido>();
		for (Producto producto : seleccion) {
			int cantidad = cantidades.get(producto.getId());
			if (!producto.isDisponible() || producto.getStock() < cantidad) {
				throw new ReglaNegocioException("Stock insuficiente para " + producto.getNombre());
			}
			items.add(new LineaPedido(producto.getId(), producto.getNombre(), producto.getIcono(), producto.getPrecio(), cantidad));
			producto.setStock(producto.getStock() - cantidad);
		}
		var nuevo = new PedidoConfirmado(pedido.referencia(), detalle, usuario, items);
		entidades.persist(nuevo);
		return usuario == null ? null : nuevo.resumen();
	}

	@Transactional(readOnly = true)
	public List<PedidoResponse> listarTodos() {
		return entidades.createQuery("""
				select p from PedidoConfirmado p left join fetch p.items
				order by p.fecha desc nulls last, p.referencia
				""", PedidoConfirmado.class).getResultList().stream().map(PedidoConfirmado::resumen).toList();
	}

	@Transactional
	public PedidoResponse actualizarEstado(UUID referencia, EstadoPedido estado) {
		var pedido = entidades.find(PedidoConfirmado.class, referencia, LockModeType.PESSIMISTIC_WRITE);
		if (pedido == null) throw new RecursoNoEncontradoException("Pedido no encontrado");
		if (pedido.getEstado() == estado) return pedido.resumen();

		pedido.cambiarEstado(estado);
		if (estado == EstadoPedido.CANCELADO) {
			var cantidades = pedido.cantidadesCompradas();
			var seleccion = productos.bloquearPorIds(cantidades.keySet());
			if (seleccion.size() != cantidades.size()) {
				throw new ReglaNegocioException("No se puede devolver el stock porque falta un producto del pedido");
			}
			for (Producto producto : seleccion) {
				producto.setStock(Math.addExact(producto.getStock(), cantidades.get(producto.getId())));
			}
		}
		return pedido.resumen();
	}

	@Transactional(readOnly = true)
	public List<PedidoResponse> historial(String correo) {
		return entidades.createQuery("""
				select p from PedidoConfirmado p left join fetch p.items
				where p.usuario.correo = :correo order by p.fecha desc, p.referencia
				""", PedidoConfirmado.class)
				.setParameter("correo", correo).getResultList().stream().map(PedidoConfirmado::resumen).toList();
	}
}
