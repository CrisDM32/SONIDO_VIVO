package cl.sonidovivo.productos.service;

import cl.sonidovivo.productos.dto.DatosCuentaResponse;
import cl.sonidovivo.productos.dto.LoginRequest;
import cl.sonidovivo.productos.dto.LoginResponse;
import cl.sonidovivo.productos.dto.RegistroRequest;
import cl.sonidovivo.productos.dto.RegistroResponse;

public interface AutenticacionService {

	DatosCuentaResponse datosCuenta(String correo);

	LoginResponse iniciarSesion(LoginRequest request);

	RegistroResponse registrar(RegistroRequest request);

}
