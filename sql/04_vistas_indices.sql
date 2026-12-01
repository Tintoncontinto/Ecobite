-- =============================================================================
-- VISTA: vw_lotes_disponibles_detalle (R6)
-- Simplifica la consulta principal del catalogo uniendo lotes_excedentes con
-- comercios, zonas y categorias_comercio mediante INNER JOIN.
-- Filtra unicamente los lotes disponibles (ACTIVO o VENTANA_DONACION) con
-- stock_disponible > 0, calculando ademas el porcentaje de descuento actual.
-- Esta vista sera consumida directamente por la API REST y la interfaz web.
-- =============================================================================
CREATE OR REPLACE VIEW vw_lotes_disponibles_detalle AS
SELECT
    l.id_lote,
    l.titulo,
    l.peso_gramos,
    l.stock_disponible,
    l.precio_original,
    l.precio_vigente,
    ROUND(((l.precio_original - l.precio_vigente) / l.precio_original) * 100, 1) AS porcentaje_descuento,
    l.ventana_inicio,
    l.ventana_fin,
    l.estado_lote,
    c.id_comercio,
    c.razon_social AS comercio,
    c.direccion,
    z.nombre AS zona,
    z.localidad,
    cat.nombre AS categoria
FROM lotes_excedentes l
INNER JOIN comercios c ON l.id_comercio = c.id_comercio
INNER JOIN zonas z ON c.id_zona = z.id_zona
INNER JOIN categorias_comercio cat ON c.id_categoria = cat.id_categoria
WHERE l.estado_lote IN ('ACTIVO', 'VENTANA_DONACION')
  AND l.stock_disponible > 0;


-- =============================================================================
-- INDICE 1: idx_lotes_estado_precio (R7)
-- Indice compuesto sobre (estado_lote, precio_vigente) en lotes_excedentes.
-- Justificacion: las consultas mas frecuentes del catalogo y de la vista
-- vw_lotes_disponibles_detalle filtran por estado_lote ('ACTIVO', 'VENTANA_DONACION')
-- y ordenan o filtran por precio_vigente. Evita escaneos secuenciales completos
-- (Seq Scan) a medida que crece el historico de lotes agotados.
-- =============================================================================
CREATE INDEX IF NOT EXISTS idx_lotes_estado_precio
    ON lotes_excedentes (estado_lote, precio_vigente);


-- =============================================================================
-- INDICE 2: idx_ordenes_usuario_estado (R7)
-- Indice compuesto sobre (id_usuario, estado_orden) en ordenes_rescate.
-- Justificacion: los consumidores y ONGs consultan frecuentemente sus ordenes
-- activas o historicas filtrando por su id_usuario y por estado_orden
-- ('RESERVADA', 'PAGADA', 'ENTREGADA'). Acelera los listados por usuario y las
-- validaciones de estado en el flujo de entregas.
-- =============================================================================
CREATE INDEX IF NOT EXISTS idx_ordenes_usuario_estado
    ON ordenes_rescate (id_usuario, estado_orden);


-- =============================================================================
-- INDICE 3: idx_historial_lote_fecha (R7)
-- Indice compuesto sobre (id_lote, fecha_cambio DESC) en historial_precios.
-- Justificacion: acelera la consulta del historial de cambios tarifarios de un
-- lote especifico ordenado cronologicamente del cambio mas reciente al mas antiguo.
-- =============================================================================
CREATE INDEX IF NOT EXISTS idx_historial_lote_fecha
    ON historial_precios (id_lote, fecha_cambio DESC);
