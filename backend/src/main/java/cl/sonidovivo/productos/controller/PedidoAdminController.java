package cl.sonidovivo.productos.controller;

import java.util.List;
import java.util.UUID;

import org.springframework.web.bind.annotation.*;

import cl.sonidovivo.productos.dto.PedidoResponse;
import cl.sonidovivo.productos.model.EstadoPedido;
import cl.sonidovivo.productos.service.PedidoService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;

@RestController
@RequestMapping("/api/v1/admin/pedidos")
public class PedidoAdminController {
	public record CambioEstado(@NotNull EstadoPedido estado) {}

	private final PedidoService pedidos;

	public PedidoAdminController(PedidoService pedidos) {
		this.pedidos = pedidos;
	}

	@GetMapping
	public List<PedidoResponse> listar() {
		return pedidos.listarTodos();
	}

	@PatchMapping("/{referencia}/estado")
	public PedidoResponse cambiarEstado(@PathVariable UUID referencia, @Valid @RequestBody CambioEstado cambio) {
		return pedidos.actualizarEstado(referencia, cambio.estado());
	}
}