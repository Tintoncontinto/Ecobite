package com.ecobite.repository;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

@Repository
public class ConsultaAvanzadaRepository {

    private final JdbcTemplate jdbcTemplate;

    public ConsultaAvanzadaRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    /**
     * CONSULTA SOBRE VISTA: vw_lotes_disponibles_detalle
     * Se ejecuta al consultar GET /api/consultas/lotes-disponibles (catálogo principal).
     * Simplifica los JOIN entre lotes_excedentes, comercios, zonas y categorias_comercio.
     */
    public Object listarLotesDisponiblesVista() {
        String sql = "/* Consulta directa sobre la vista de lotes disponibles con JOINs */ " +
                "SELECT * FROM vw_lotes_disponibles_detalle";
        return jdbcTemplate.queryForList(sql);
    }

    /**
     * SUBCONSULTA: Ofertas destacadas por debajo del precio promedio vigente
     * Propósito: identificar los lotes activos con mejor oportunidad económica para el consumidor.
     * Cuándo se ejecuta: al invocar GET /api/consultas/ofertas-destacadas desde la API o la interfaz web.
     * Qué hace cada bloque:
     *   - Bloque principal (SELECT + JOINs): une lotes_excedentes con comercios, zonas y categorias_comercio
     *     y calcula el porcentaje de descuento respecto al precio_original.
     *   - Filtro externo (WHERE): restringe a lotes en estado ACTIVO y con stock_disponible > 0.
     *   - Subconsulta escalar en WHERE: calcula AVG(precio_vigente) únicamente sobre los lotes activos con stock
     *     para filtrar aquellos cuyo precio_vigente es menor o igual al promedio del mercado actual.
     *   - Ordenamiento (ORDER BY): prioriza mayor porcentaje de descuento y menor precio vigente.
     */
    public Object listarOfertasDestacadas() {
        String sql = "/* SUBCONSULTA RF: Lotes activos cuyo precio vigente es menor o igual al promedio actual */ " +
                "SELECT l.id_lote, l.titulo, c.razon_social AS comercio, z.nombre AS zona, " +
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
                "    /* Subconsulta escalar: precio promedio de los lotes activos disponibles */ " +
                "    SELECT AVG(precio_vigente) FROM lotes_excedentes " +
                "    WHERE estado_lote = 'ACTIVO' AND stock_disponible > 0" +
                ") " +
                "ORDER BY porcentaje_descuento DESC, l.precio_vigente ASC";
        return jdbcTemplate.queryForList(sql);
    }

    /**
     * Consulta de auditoría tarifaria generada por el trigger trg_auditar_cambio_precio (RN-09).
     * Se ejecuta al consultar GET /api/consultas/historial-precios.
     */
    public Object listarHistorialPrecios() {
        String sql = "SELECT h.id_historial, h.id_lote, l.titulo AS lote, h.precio_anterior, " +
                "h.precio_nuevo, h.stock_momento, h.fecha_cambio " +
                "FROM historial_precios h " +
                "JOIN lotes_excedentes l ON h.id_lote = l.id_lote " +
                "ORDER BY h.fecha_cambio DESC";
        return jdbcTemplate.queryForList(sql);
    }

    /**
     * Consulta del historial de precios filtrado para un lote específico.
     * Se ejecuta al consultar GET /api/consultas/lotes/{idLote}/historial-precios.
     */
    public Object listarHistorialPorLote(Integer idLote) {
        String sql = "SELECT h.id_historial, h.id_lote, l.titulo AS lote, h.precio_anterior, " +
                "h.precio_nuevo, h.stock_momento, h.fecha_cambio " +
                "FROM historial_precios h " +
                "JOIN lotes_excedentes l ON h.id_lote = l.id_lote " +
                "WHERE h.id_lote = ? " +
                "ORDER BY h.fecha_cambio DESC";
        return jdbcTemplate.queryForList(sql, idLote);
    }

    /**
     * Consulta analítica agregada sobre metricas_impacto (actualizada por trigger RN-10).
     * Se ejecuta al consultar GET /api/consultas/resumen-impacto.
     */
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