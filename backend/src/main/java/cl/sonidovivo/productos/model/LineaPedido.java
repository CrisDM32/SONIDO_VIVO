package cl.sonidovivo.productos.model;

import jakarta.persistence.Embeddable;

@Embeddable
public record LineaPedido(Long id, String nombre, String icono, int precio, int cantidad) {}
