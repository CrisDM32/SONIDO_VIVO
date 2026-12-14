package cl.sonidovivo.productos.controller;

import java.security.Principal;
import java.util.List;

import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import cl.sonidovivo.productos.dto.PedidoRequest;
import cl.sonidovivo.productos.dto.PedidoResponse;
import cl.sonidovivo.productos.service.PedidoService;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/v1/pedidos")
public class PedidoController {
	private final PedidoService pedidos;

	public PedidoController(PedidoService pedidos) {
		this.pedidos = pedidos;
	}

	@PostMapping
	public ResponseEntity<PedidoResponse> confirmar(@Valid @RequestBody PedidoRequest pedido, Principal principal,
			@RequestHeader(value = HttpHeaders.AUTHORIZATION, required = false) String autorizacion) {
		if (autorizacion != null && principal == null) {
			return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
		}
		var resultado = pedidos.confirmar(pedido, principal == null ? null : principal.getName());
		return resultado == null ? ResponseEntity.noContent().build() : ResponseEntity.ok(resultado);
	}

	@GetMapping
	public List<PedidoResponse> listar(Principal principal) {
		return pedidos.historial(principal.getName());
	}
}
