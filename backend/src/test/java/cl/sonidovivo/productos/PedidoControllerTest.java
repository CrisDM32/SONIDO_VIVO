package cl.sonidovivo.productos;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import java.util.concurrent.Callable;
import java.util.concurrent.CyclicBarrier;
import java.util.concurrent.Executors;
import java.util.stream.Stream;

import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;

import cl.sonidovivo.productos.model.Producto;
import cl.sonidovivo.productos.model.Usuario;
import cl.sonidovivo.productos.repository.UsuarioRepository;
import cl.sonidovivo.productos.service.JwtServicio;
import cl.sonidovivo.productos.repository.ProductoRepository;

@SpringBootTest
class PedidoControllerTest {
	@Autowired private ProductoRepository productos;
	@Autowired private WebApplicationContext contexto;
	@Autowired private UsuarioRepository usuarios;
	@Autowired private JwtServicio jwt;
	private final List<Usuario> compradores = new ArrayList<>();
	private MockMvc mvc;
	private List<Producto> seleccion;

	@BeforeEach
	void preparar() {
		mvc = MockMvcBuilders.webAppContextSetup(contexto).apply(springSecurity()).build();
		seleccion = productos.saveAll(List.of(
				new Producto("Guitarra de prueba", "Instrumentos", 100, "G", 3),
				new Producto("Cable de prueba", "Accesorios", 50, "C", 1)));
	}

	@AfterEach
	void limpiar() {
		productos.deleteAll(seleccion);
		usuarios.deleteAll(compradores);
	}

	private int comprar(UUID referencia, int primera, int segunda) throws Exception {
		String json = """
				{"referencia":"%s","items":[{"id":%d,"cantidad":%d},{"id":%d,"cantidad":%d}]}
				""".formatted(referencia, seleccion.get(0).getId(), primera, seleccion.get(1).getId(), segunda);
		return mvc.perform(post("/api/v1/pedidos").contentType(MediaType.APPLICATION_JSON).content(json))
				.andReturn().getResponse().getStatus();
	}

	private String crearComprador() {
		var usuario = new Usuario();
		usuario.setCorreo(UUID.randomUUID() + "@test.cl");
		usuario.setClave("clave");
		usuario.setNombre("Comprador");
		usuario.setPerfil("cliente");
		compradores.add(usuarios.save(usuario));
		return "Bearer " + jwt.generar(usuario);
	}

	@Test
	void historialPerteneceAlCompradorYConservaLosDatosDeLaCompra() throws Exception {
		String ruta = "/api/v1/pedidos";
		String ana = crearComprador();
		String luis = crearComprador();
		UUID referencia = UUID.randomUUID();
		var producto = seleccion.get(0);
		String solicitud = """
				{"referencia":"%s","items":[{"id":%d,"cantidad":2}]}
				""".formatted(referencia, producto.getId());

		mvc.perform(post(ruta).header("Authorization", "Bearer invalido")
				.contentType(MediaType.APPLICATION_JSON).content(solicitud)).andExpect(status().isUnauthorized());
		for (int intento = 0; intento < 2; intento++) {
			mvc.perform(post(ruta).header("Authorization", ana).contentType(MediaType.APPLICATION_JSON).content(solicitud))
					.andExpect(status().isOk()).andExpect(jsonPath("$.numero").value("SV-" + referencia));
		}
		assertEquals(List.of(1, 1), stock());
		productos.deleteById(producto.getId());
		mvc.perform(get(ruta).header("Authorization", ana))
				.andExpect(status().isOk()).andExpect(jsonPath("$.length()").value(1))
				.andExpect(jsonPath("$[0].fecha").isString()).andExpect(jsonPath("$[0].total").value(200))
				.andExpect(jsonPath("$[0].items[0].nombre").value(producto.getNombre()))
				.andExpect(jsonPath("$[0].items[0].precio").value(100))
				.andExpect(jsonPath("$[0].items[0].cantidad").value(2));
		mvc.perform(get(ruta).header("Authorization", luis)).andExpect(status().isOk()).andExpect(jsonPath("$").isEmpty());
		mvc.perform(get(ruta)).andExpect(status().isUnauthorized());
		mvc.perform(post(ruta).header("Authorization", luis).contentType(MediaType.APPLICATION_JSON).content(solicitud))
				.andExpect(status().isConflict());
	}

	private int cambiarEstado(UUID referencia, String token, String estado) throws Exception {
		return mvc.perform(patch("/api/v1/admin/pedidos/" + referencia + "/estado").header("Authorization", token)
				.contentType(MediaType.APPLICATION_JSON).content("{\"estado\":\"" + estado + "\"}"))
				.andReturn().getResponse().getStatus();
	}

	@Test
	void elAdministradorActualizaElEstadoQueVeElComprador() throws Exception {
		var cliente = crearComprador();
		var admin = "Bearer " + jwt.generar(usuarios.findByCorreo("admin@sonidovivo.cl").orElseThrow());
		var ref = UUID.randomUUID();
		String json = """
				{"referencia":"%s","items":[{"id":%d,"cantidad":1}]}
				""".formatted(ref, seleccion.get(0).getId());
		mvc.perform(post("/api/v1/pedidos").header("Authorization", cliente).contentType(MediaType.APPLICATION_JSON)
				.content(json)).andExpect(jsonPath("$.estado").value("Procesando"));
		mvc.perform(get("/api/v1/admin/pedidos").header("Authorization", cliente)).andExpect(status().isForbidden());
		mvc.perform(get("/api/v1/admin/pedidos").header("Authorization", admin)).andExpect(status().isOk());
		assertEquals(403, cambiarEstado(ref, cliente, "Cancelado"));
		assertEquals(400, cambiarEstado(ref, admin, "Desconocido"));
		assertEquals(409, cambiarEstado(ref, admin, "Completado"));
		assertEquals(200, cambiarEstado(ref, admin, "En camino"));
		assertEquals(200, cambiarEstado(ref, admin, "Completado"));
		assertEquals(409, cambiarEstado(ref, admin, "Cancelado"));
		mvc.perform(get("/api/v1/pedidos").header("Authorization", cliente))
				.andExpect(jsonPath("$[0].estado").value("Completado"));
		assertEquals(List.of(2, 1), stock());
	}

	@Test
	void dosCancelacionesSimultaneasDevuelvenLasUnidadesUnaSolaVez() throws Exception {
		var ref = UUID.randomUUID();
		assertEquals(204, comprar(ref, 2, 1));
		var admin = "Bearer " + jwt.generar(usuarios.findByCorreo("admin@sonidovivo.cl").orElseThrow());
		var inicio = new CyclicBarrier(2);
		Callable<Integer> cancelar = () -> {
			inicio.await();
			return cambiarEstado(ref, admin, "Cancelado");
		};
		try (var ejecutor = Executors.newFixedThreadPool(2)) {
			var primero = ejecutor.submit(cancelar);
			var segundo = ejecutor.submit(cancelar);
			assertEquals(200, primero.get());
			assertEquals(200, segundo.get());
		}
		assertEquals(409, cambiarEstado(ref, admin, "En camino"));
		assertEquals(List.of(3, 1), stock());
	}

	private List<Integer> stock() {
		return seleccion.stream().map(p -> productos.findById(p.getId()).orElseThrow().getStock()).toList();
	}

	@Test
	void confirmaUnaSolaVezAunqueSeReintenteElPedido() throws Exception {
		UUID referencia = UUID.randomUUID();
		assertEquals(204, comprar(referencia, 2, 1));
		assertEquals(204, comprar(referencia, 2, 1));
		assertEquals(409, comprar(referencia, 1, 1));
		assertEquals(List.of(1, 0), stock());
	}

	@Test
	void unPedidoRechazadoConservaTodoElInventario() throws Exception {
		assertEquals(409, comprar(UUID.randomUUID(), 2, 2));
		assertEquals(400, comprar(UUID.randomUUID(), -1, 1));
		assertEquals(List.of(3, 1), stock());
	}

	@Test
	void soloUnPedidoPuedeComprarLaUltimaUnidad() throws Exception {
		var inicio = new CyclicBarrier(2);
		Callable<Integer> compra = () -> {
			inicio.await();
			return comprar(UUID.randomUUID(), 2, 1);
		};
		try (var ejecutor = Executors.newFixedThreadPool(2)) {
			var primero = ejecutor.submit(compra);
			var segundo = ejecutor.submit(compra);
			assertEquals(List.of(204, 409), Stream.of(primero.get(), segundo.get()).sorted().toList());
		}
		assertEquals(List.of(1, 0), stock());
	}
}