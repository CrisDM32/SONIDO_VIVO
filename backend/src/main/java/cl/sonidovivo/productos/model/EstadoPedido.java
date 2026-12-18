package cl.sonidovivo.productos.model;

import java.util.List;
import com.fasterxml.jackson.annotation.JsonValue;

public enum EstadoPedido {
	PROCESANDO("Procesando"), EN_CAMINO("En camino"), COMPLETADO("Completado"), CANCELADO("Cancelado");

	private final String nombre;

	EstadoPedido(String nombre) {
		this.nombre = nombre;
	}

	@JsonValue
	public String nombre() {
		return nombre;
	}

	public List<EstadoPedido> siguientes() {
		return switch (this) {
			case PROCESANDO -> List.of(EN_CAMINO, CANCELADO);
			case EN_CAMINO -> List.of(COMPLETADO, CANCELADO);
			default -> List.of();
		};
	}
}