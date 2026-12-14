import { vi } from "vitest";

export const productosApi = [
  { id: 1,  codigo: "SV-INS-001", nombre: "Guitarra Acústica Yamaha",            categoria: "Instrumentos",        precio: 189990, icono: "🎸", destacado: true, disponible: true,  descripcion: "Guitarra acústica de cuerdas de acero con tapa y cuerpo de gran proyección sonora. Ideal para quienes comienzan y para presentaciones en vivo." },
  { id: 2,  codigo: "SV-INS-002", nombre: "Bajo Eléctrico Fender Precision",     categoria: "Instrumentos",        precio: 459990, icono: "🎸", destacado: true, disponible: true,  descripcion: "Bajo eléctrico de 4 cuerdas con el clásico sonido Precision: graves firmes, definición y gran comodidad de toque." },
  { id: 3,  codigo: "SV-INS-003", nombre: "Batería Acústica 5 piezas",           categoria: "Instrumentos",        precio: 650000, icono: "🥁", destacado: true, disponible: false, descripcion: "Set completo de batería acústica de 5 piezas con herrajes incluidos, pensado para ensayo y escenario." },
  { id: 4,  codigo: "SV-INS-004", nombre: "Teclado Yamaha PSR",                  categoria: "Instrumentos",        precio: 299990, icono: "🎹", destacado: true, disponible: true,  descripcion: "Teclado de 61 teclas sensibles con cientos de voces y ritmos de acompañamiento. Perfecto para aprender y componer." },
  { id: 5,  codigo: "SV-INS-005", nombre: "Amplificador Fender Champion 20",     categoria: "Instrumentos",        precio: 149990, icono: "🔈", destacado: false, disponible: true,  descripcion: "Amplificador de guitarra de 20 W con efectos integrados y entrada para audífonos. Compacto y versátil." },
  { id: 6,  codigo: "SV-ACC-001", nombre: "Micrófono Shure SM58",                categoria: "Accesorios",          precio: 89990,  icono: "🎤", destacado: false, disponible: true,  descripcion: "Micrófono dinámico cardioide, el estándar de la industria para voz en vivo. Resistente y con excelente rechazo de ruido." },
  { id: 7,  codigo: "SV-ACC-002", nombre: "Cable de instrumento 3 metros",       categoria: "Accesorios",          precio: 8990,   icono: "🔌", destacado: false, disponible: true,  descripcion: "Cable de 3 metros con conectores jack de 6,3 mm y buen blindaje contra ruidos. Para guitarra, bajo y teclado." },
  { id: 8,  codigo: "SV-ACC-003", nombre: "Pedal de efectos Boss DS-1",          categoria: "Accesorios",          precio: 45990,  icono: "🎛️", destacado: false, disponible: true,  descripcion: "Pedal de distorsión clásico con controles de tono, nivel y distorsión. Carcasa metálica de gran durabilidad." },
  { id: 9,  codigo: "SV-ACC-004", nombre: "Correa para guitarra",                categoria: "Accesorios",          precio: 12990,  icono: "🎸", destacado: false, disponible: true,  descripcion: "Correa ajustable y acolchada que reparte el peso del instrumento para tocar cómodo durante horas." },
  { id: 10, codigo: "SV-EST-001", nombre: "Interfaz de audio Focusrite 2i2",     categoria: "Estudio de Grabación", precio: 159990, icono: "🎚️", destacado: false, disponible: true,  descripcion: "Interfaz USB de 2 entradas y 2 salidas con preamplificadores de alta calidad para grabar voces e instrumentos." },
  { id: 11, codigo: "SV-EST-002", nombre: "Monitores de estudio KRK Rokit 5",    categoria: "Estudio de Grabación", precio: 289990, icono: "🔊", destacado: false, disponible: false, descripcion: "Par de monitores activos de 5 pulgadas con respuesta precisa para mezcla y masterización en casa." },
  { id: 12, codigo: "SV-EST-003", nombre: "Audífonos de estudio Audio-Technica", categoria: "Estudio de Grabación", precio: 69990,  icono: "🎧", destacado: false, disponible: true,  descripcion: "Audífonos de estudio cerrados con sonido fiel y aislamiento, ideales para grabar y mezclar." },
];

export function stubCatalogo(lista = productosApi) {
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url, opciones) => {
      const productos = lista.map((p) => ({ stock: p.disponible ? 8 : 0, ...p }))
      if (url.endsWith('/pedidos') && opciones?.method === 'POST') {
        const { items } = JSON.parse(opciones.body)
        const ok = items.every(({ id, cantidad }) => productos.some((p) => p.id === id && p.stock >= cantidad))
        return { ok, status: ok ? 204 : 409 }
      }
      return { ok: true, json: async () => productos }
    })
  );
}
