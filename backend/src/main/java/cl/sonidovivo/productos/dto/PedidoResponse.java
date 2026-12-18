package cl.sonidovivo.productos.dto;

import java.time.Instant;
import java.util.UUID;
import cl.sonidovivo.productos.model.EstadoPedido;
import java.util.List;

import cl.sonidovivo.productos.model.LineaPedido;

public record PedidoResponse(UUID referencia, String numero, Instant fecha, Long total, List<LineaPedido> items,
		EstadoPedido estado, List<EstadoPedido> siguientes) {}
