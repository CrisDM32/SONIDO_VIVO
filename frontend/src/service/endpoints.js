import { Variables } from '../config/variables.js'

export const Rutas = {
  login: `${Variables.apiUrl}/auth/login`,
  registro: `${Variables.apiUrl}/auth/registro`,
  pedidos: `${Variables.apiUrl}/pedidos`,
  productos: `${Variables.apiUrl}/productos`,
  adminPedidos: `${Variables.apiUrl}/admin/pedidos`,
  adminProductos: `${Variables.apiUrl}/admin/productos`,
  adminUsuarios: `${Variables.apiUrl}/admin/usuarios`,
}
