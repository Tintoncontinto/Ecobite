package com.ecobite.repository;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

@Repository
public class ConsultaAvanzadaRepository {

    private final JdbcTemplate jdbcTemplate;

    public ConsultaAvanzadaRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public Object listarLotesDisponiblesVista() {
        return jdbcTemplate.queryForList("SELECT * FROM vw_lotes_disponibles_detalle");
    }

    public Object listarOfertasDestacadas() {
        String sql = "SELECT l.id_lote, l.titulo, c.razon_social AS comercio, z.nombre AS zona, " +
                "cat.nombre AS categoria, l.stock_disponible, l.precio_original, l.precio_vigente, " +
                "ROUND(((l.precio_original - l.precio_vigente) / l.precio_original) * 100, 2) AS porcentaje_descuento, " +
                "l.estado_lote, l.ventana_fin " +
                "FROM lotes_excedentes l " +
                "JOIN comercios c ON l.id_comercio = c.id_comercio " +
                "JOIN zonas z ON c.id_zona = z.id_zona " +
                "JOIN categorias_comercio cat ON c.id_categoria = cat.id_categoria " +
                "WHERE l.estado_lote = 'ACTIVO' " +
                "AND l.stock_disponible > 0 " +
                "AND l.precio_vigente <= (" +
                "    SELECT AVG(precio_vigente) FROM lotes_excedentes " +
                "    WHERE estado_lote = 'ACTIVO' AND stock_disponible > 0" +
                ") " +
                "ORDER BY porcentaje_descuento DESC, l.precio_vigente ASC";
        return jdbcTemplate.queryForList(sql);
    }

    public Object listarHistorialPrecios() {
        String sql = "SELECT h.id_historial, h.id_lote, l.titulo AS lote, h.precio_anterior, " +
                "h.precio_nuevo, h.stock_momento, h.fecha_cambio " +
                "FROM historial_precios h " +
                "JOIN lotes_excedentes l ON h.id_lote = l.id_lote " +
                "ORDER BY h.fecha_cambio DESC";
        return jdbcTemplate.queryForList(sql);
    }

    public Object listarHistorialPorLote(Integer idLote) {
        String sql = "SELECT h.id_historial, h.id_lote, l.titulo AS lote, h.precio_anterior, " +
                "h.precio_nuevo, h.stock_momento, h.fecha_cambio " +
                "FROM historial_precios h " +
                "JOIN lotes_excedentes l ON h.id_lote = l.id_lote " +
                "WHERE h.id_lote = ? " +
                "ORDER BY h.fecha_cambio DESC";
        return jdbcTemplate.queryForList(sql, idLote);
    }

    public Object listarResumenImpacto() {
        String sql = "SELECT c.id_comercio, c.razon_social AS comercio, z.nombre AS zona, " +
                "COALESCE(SUM(m.kg_rescatados), 0) AS total_kg_rescatados, " +
                "COALESCE(SUM(m.co2_evitado_kg), 0) AS total_co2_evitado_kg, " +
                "COALESCE(SUM(m.ingresos_recuperados), 0) AS total_ingresos_recuperados " +
                "FROM comercios c " +
                "JOIN zonas z ON c.id_zona = z.id_zona " +
                "LEFT JOIN metricas_impacto m ON c.id_comercio = m.id_comercio " +
                "GROUP BY c.id_comercio, c.razon_social, z.nombre " +
                "ORDER BY total_kg_rescatados DESC";
        return jdbcTemplate.queryForList(sql);
    }
}