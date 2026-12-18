package cl.sonidovivo.productos.dto;

import java.util.List;
import java.util.UUID;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

public record PedidoRequest(@NotNull UUID referencia, @NotEmpty List<@NotNull @Valid Linea> items) {
	public record Linea(@NotNull @Positive Long id, @Positive int cantidad) {}
}
