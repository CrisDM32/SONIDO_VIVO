package cl.sonidovivo.productos.model;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Objects;
import java.util.Map;
import java.util.TreeMap;
import cl.sonidovivo.productos.exception.ReglaNegocioException;
import java.util.UUID;

import org.hibernate.annotations.OnDelete;
import org.hibernate.annotations.OnDeleteAction;

import cl.sonidovivo.productos.dto.PedidoResponse;
import jakarta.persistence.*;

@Entity
@Table(name = "pedidos_confirmados", indexes = @Index(columnList = "usuario_id,fecha"))
public class PedidoConfirmado {
	@Id
	private UUID referencia;

	@Column(nullable = false, columnDefinition = "text")
	private String detalle;

	@ManyToOne(fetch = FetchType.LAZY)
	@JoinColumn(name = "usuario_id")
	@OnDelete(action = OnDeleteAction.SET_NULL)
	private Usuario usuario;
	private Instant fecha;
	private Long total;

	@Enumerated(EnumType.STRING)
	@Column(nullable = false, columnDefinition = "varchar(20) default 'PROCESANDO'")
	private EstadoPedido estado = EstadoPedido.PROCESANDO;

	public EstadoPedido getEstado() {
		return estado;
	}

	public void cambiarEstado(EstadoPedido nuevo) {
		if (!estado.siguientes().contains(nuevo)) {
			throw new ReglaNegocioException(
					"No se puede pasar de " + estado.nombre() + " a " + nuevo.nombre());
		}
		estado = nuevo;
	}

	public Map<Long, Integer> cantidadesCompradas() {
		var cantidades = new TreeMap<Long, Integer>();
		if (items.isEmpty()) {
			// Los primeros pedidos solo guardaban el mapa ordenado de cantidades en detalle.
			for (String entrada : detalle.substring(1, detalle.length() - 1).split(", ")) {
				String[] par = entrada.split("=");
				cantidades.put(Long.valueOf(par[0]), Integer.valueOf(par[1]));
			}
		} else {
			items.forEach(item -> cantidades.put(item.id(), item.cantidad()));
		}
		return cantidades;
	}

	@ElementCollection
	@CollectionTable(name = "pedido_items", joinColumns = @JoinColumn(name = "pedido_id"))
	@OrderColumn(name = "posicion")
	private List<LineaPedido> items = new ArrayList<>();

	protected PedidoConfirmado() {}

	public PedidoConfirmado(UUID referencia, String detalle, Usuario usuario, List<LineaPedido> items) {
		this.referencia = referencia;
		this.detalle = detalle;
		this.usuario = usuario;
		this.fecha = Instant.now();
		this.items.addAll(items);
		this.total = items.stream().mapToLong(i -> (long) i.precio() * i.cantidad()).sum();
	}

	public boolean coincide(String detalle, Usuario comprador) {
		return this.detalle.equals(detalle) && Objects.equals(usuario, comprador);
	}

	public PedidoResponse resumen() {
		return new PedidoResponse(referencia, "SV-" + referencia, fecha, total, List.copyOf(items), estado, estado.siguientes());
	}
}
