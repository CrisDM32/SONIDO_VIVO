package cl.sonidovivo.productos.controller;

import java.security.Principal;
import org.springframework.web.bind.annotation.GetMapping;
import cl.sonidovivo.productos.dto.DatosCuentaResponse;
import io.swagger.v3.oas.annotations.tags.Tag;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import cl.sonidovivo.productos.dto.LoginRequest;
import cl.sonidovivo.productos.dto.LoginResponse;
import cl.sonidovivo.productos.dto.RegistroRequest;
import cl.sonidovivo.productos.dto.RegistroResponse;
import cl.sonidovivo.productos.service.AutenticacionService;
import jakarta.validation.Valid;

@Tag(name = "Autenticación", description = "Registro e inicio de sesión.")
@RestController
@RequestMapping("/api/v1/auth")
public class AutenticacionController {

	private final AutenticacionService autenticacionService;

	public AutenticacionController(AutenticacionService autenticacionService) {
		this.autenticacionService = autenticacionService;
	}

	@GetMapping("/cuenta")
	public DatosCuentaResponse cuenta(Principal principal) {
		return autenticacionService.datosCuenta(principal.getName());
	}

	@PostMapping("/login")
	public LoginResponse login(@RequestBody LoginRequest request) {
		return autenticacionService.iniciarSesion(request);
	}

	@PostMapping("/registro")
	@ResponseStatus(HttpStatus.CREATED)
	public RegistroResponse registro(@Valid @RequestBody RegistroRequest request) {
		return autenticacionService.registrar(request);
	}

}
