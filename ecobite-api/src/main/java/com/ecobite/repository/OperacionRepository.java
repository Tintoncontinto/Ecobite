package com.ecobite.repository;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.NoSuchElementException;

@Repository
public class OperacionRepository {

    private final JdbcTemplate jdbcTemplate;

    public OperacionRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public Object listarOrdenes() {
        String sql = "SELECT o.id_orden, o.id_lote, l.titulo AS lote, c.razon_social AS comercio, " +
                "o.id_usuario, u.nombre_completo AS usuario, u.rol, o.cantidad, o.precio_unitario, " +
                "o.metodo_pago, o.estado_orden, o.codigo_retiro, o.fecha_reserva, o.fecha_expiracion " +
                "FROM ordenes_rescate o " +
                "JOIN lotes_excedentes l ON o.id_lote = l.id_lote " +
                "JOIN comercios c ON l.id_comercio = c.id_comercio " +
                "JOIN usuarios u ON o.id_usuario = u.id_usuario " +
                "ORDER BY o.id_orden DESC";
        return jdbcTemplate.queryForList(sql);
    }

    public Object reservarLote(Integer idLote, Integer idUsuario, Integer cantidad, String metodoPago) {
        jdbcTemplate.update("CALL pr_reservar_lote(?, ?, ?, ?)", idLote, idUsuario, cantidad, metodoPago);
        String sql = "SELECT o.id_orden, o.id_lote, l.titulo AS lote, o.id_usuario, u.nombre_completo AS usuario, " +
                "o.cantidad, o.precio_unitario, o.metodo_pago, o.estado_orden, o.codigo_retiro, " +
                "o.fecha_reserva, o.fecha_expiracion " +
                "FROM ordenes_rescate o " +
                "JOIN lotes_excedentes l ON o.id_lote = l.id_lote " +
                "JOIN usuarios u ON o.id_usuario = u.id_usuario " +
                "WHERE o.id_lote = ? AND o.id_usuario = ? " +
                "ORDER BY o.id_orden DESC LIMIT 1";
        return jdbcTemplate.queryForMap(sql, idLote, idUsuario);
    }

    public Object pagarOrden(Integer idOrden, String metodoPago) {
        int filas = jdbcTemplate.update(
                "UPDATE ordenes_rescate " +
                "SET estado_orden = 'PAGADA', " +
                "    metodo_pago = COALESCE(?, metodo_pago, 'TARJETA'), " +
                "    codigo_retiro = COALESCE(codigo_retiro, 'RET-' || LPAD(id_orden::text, 5, '0')) " +
                "WHERE id_orden = ? AND estado_orden = 'RESERVADA'",
                metodoPago, idOrden
        );
        if (filas == 0) {
            Integer existe = jdbcTemplate.queryForObject(
                    "SELECT COUNT(*) FROM ordenes_rescate WHERE id_orden = ?",
                    Integer.class,
                    idOrden
            );
            if (existe == null || existe == 0) {
                throw new NoSuchElementException("Orden de rescate no encontrada con id: " + idOrden);
            }
            throw new IllegalArgumentException("La orden " + idOrden + " no se encuentra en estado RESERVADA");
        }
        return jdbcTemplate.queryForMap(
                "SELECT id_orden, id_lote, id_usuario, cantidad, precio_unitario, metodo_pago, " +
                "estado_orden, codigo_retiro, fecha_reserva, fecha_expiracion " +
                "FROM ordenes_rescate WHERE id_orden = ?",
                idOrden
        );
    }

    public Object actualizarPrecioDinamico(Integer idLote, BigDecimal porcentajeDescuento) {
        jdbcTemplate.update("CALL pr_actualizar_precio_dinamico(?, ?)", idLote, porcentajeDescuento);
        return jdbcTemplate.queryForMap(
                "SELECT id_lote, titulo, precio_original, precio_base, precio_minimo, " +
                "precio_vigente, stock_disponible, estado_lote " +
                "FROM lotes_excedentes WHERE id_lote = ?",
                idLote
        );
    }

    public Object confirmarEntrega(Integer idOrden, String codigoRetiro) {
        jdbcTemplate.update("CALL pr_confirmar_entrega(?, ?)", idOrden, codigoRetiro);
        return jdbcTemplate.queryForMap(
                "SELECT id_orden, id_lote, id_usuario, cantidad, precio_unitario, metodo_pago, " +
                "estado_orden, codigo_retiro " +
                "FROM ordenes_rescate WHERE id_orden = ?",
                idOrden
        );
    }
}