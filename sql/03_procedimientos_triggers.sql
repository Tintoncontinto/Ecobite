-- =============================================================================
-- TRIGGER: trg_validar_reserva_donacion (RN-08)
-- Se dispara BEFORE INSERT OR UPDATE en la tabla ordenes_rescate.
-- Verifica que, si el lote se encuentra en estado 'VENTANA_DONACION',
-- únicamente un usuario con rol 'ONG' y entidad verificada pueda reservarlo.
-- Además, fuerza el precio_unitario a 0.00 y metodo_pago a 'DONACION'.
-- =============================================================================
CREATE OR REPLACE FUNCTION fn_validar_reserva_donacion()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
DECLARE
    v_estado_lote VARCHAR(20);
    v_rol_usuario VARCHAR(15);
    v_ong_verif   BOOLEAN;
BEGIN
    -- Consultar el estado actual del lote que se intenta reservar
    SELECT estado_lote INTO v_estado_lote
      FROM lotes_excedentes
     WHERE id_lote = NEW.id_lote;

    -- Si el lote está en ventana de donación, validar rol y verificación de la ONG
    IF v_estado_lote = 'VENTANA_DONACION' THEN
        SELECT u.rol, o.verificada
          INTO v_rol_usuario, v_ong_verif
          FROM usuarios u
          LEFT JOIN organizaciones_ong o ON o.id_usuario = u.id_usuario
         WHERE u.id_usuario = NEW.id_usuario;

        IF v_rol_usuario IS DISTINCT FROM 'ONG' OR COALESCE(v_ong_verif, false) = false THEN
            RAISE EXCEPTION 'El lote % esta en VENTANA_DONACION y solo puede ser reservado por una ONG verificada (usuario % tiene rol %)',
                NEW.id_lote, NEW.id_usuario, COALESCE(v_rol_usuario, 'INEXISTENTE');
        END IF;

        -- Asegurar gratuidad y método de pago de donación
        NEW.precio_unitario := 0.00;
        NEW.metodo_pago := 'DONACION';
    END IF;

    RETURN NEW;
END;
$$;

CREATE OR REPLACE TRIGGER trg_validar_reserva_donacion
BEFORE INSERT OR UPDATE ON ordenes_rescate
FOR EACH ROW EXECUTE FUNCTION fn_validar_reserva_donacion();


-- =============================================================================
-- TRIGGER: trg_auditar_cambio_precio (RN-09)
-- Se dispara AFTER UPDATE OF precio_vigente en la tabla lotes_excedentes,
-- únicamente cuando el precio nuevo difiere del anterior.
-- Inserta un registro inmutable en historial_precios con el precio anterior,
-- el nuevo precio, el stock en ese instante y la fecha del cambio.
-- =============================================================================
CREATE OR REPLACE FUNCTION fn_auditar_cambio_precio()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
    -- Registrar la trazabilidad del cambio tarifario para auditoría
    INSERT INTO historial_precios (id_lote, precio_anterior, precio_nuevo, stock_momento, fecha_cambio)
    VALUES (NEW.id_lote, OLD.precio_vigente, NEW.precio_vigente, NEW.stock_disponible, CURRENT_TIMESTAMP);
    RETURN NEW;
END;
$$;

CREATE OR REPLACE TRIGGER trg_auditar_cambio_precio
AFTER UPDATE OF precio_vigente ON lotes_excedentes
FOR EACH ROW
WHEN (OLD.precio_vigente IS DISTINCT FROM NEW.precio_vigente)
EXECUTE FUNCTION fn_auditar_cambio_precio();


-- =============================================================================
-- TRIGGER: trg_actualizar_metricas_impacto (RN-10)
-- Se dispara AFTER UPDATE OF estado_orden en la tabla ordenes_rescate,
-- cuando una orden transiciona a estado 'ENTREGADA'.
-- Calcula los kilogramos rescatados, el CO2 evitado (kg * 2.5) y los ingresos
-- recuperados, acumulándolos en metricas_impacto para el comercio y mes actual.
-- =============================================================================
CREATE OR REPLACE FUNCTION fn_actualizar_metricas_impacto()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
DECLARE
    v_id_comercio INT;
    v_peso_gramos INT;
    v_kg_orden    NUMERIC(10,2);
    v_co2_orden   NUMERIC(10,2);
    v_ingreso     NUMERIC(12,2);
    v_anio        INT;
    v_mes         INT;
BEGIN
    -- Obtener el comercio dueño del lote y el peso unitario en gramos
    SELECT id_comercio, peso_gramos
      INTO v_id_comercio, v_peso_gramos
      FROM lotes_excedentes
     WHERE id_lote = NEW.id_lote;

    -- Calcular métricas de impacto ambiental y financiero de la orden entregada
    v_kg_orden  := ROUND((v_peso_gramos * NEW.cantidad) / 1000.0, 2);
    v_co2_orden := ROUND(v_kg_orden * 2.50, 2);
    v_ingreso   := ROUND(NEW.cantidad * NEW.precio_unitario, 2);
    v_anio      := EXTRACT(YEAR FROM CURRENT_TIMESTAMP)::INT;
    v_mes       := EXTRACT(MONTH FROM CURRENT_TIMESTAMP)::INT;

    -- Insertar o acumular (UPSERT) sobre el periodo mensual del comercio
    INSERT INTO metricas_impacto (id_comercio, anio, mes, kg_rescatados, co2_evitado_kg, ingresos_recuperados)
    VALUES (v_id_comercio, v_anio, v_mes, v_kg_orden, v_co2_orden, v_ingreso)
    ON CONFLICT (id_comercio, anio, mes)
    DO UPDATE SET
        kg_rescatados        = metricas_impacto.kg_rescatados + EXCLUDED.kg_rescatados,
        co2_evitado_kg       = metricas_impacto.co2_evitado_kg + EXCLUDED.co2_evitado_kg,
        ingresos_recuperados = metricas_impacto.ingresos_recuperados + EXCLUDED.ingresos_recuperados;

    RETURN NEW;
END;
$$;

CREATE OR REPLACE TRIGGER trg_actualizar_metricas_impacto
AFTER UPDATE OF estado_orden ON ordenes_rescate
FOR EACH ROW
WHEN (OLD.estado_orden IS DISTINCT FROM 'ENTREGADA' AND NEW.estado_orden = 'ENTREGADA')
EXECUTE FUNCTION fn_actualizar_metricas_impacto();


-- =============================================================================
-- PROCEDIMIENTO: pr_reservar_lote (Caso de uso principal RF-06)
-- Ejecuta la reserva de unidades de un lote como una sola unidad atómica.
-- Bloquea la fila del lote con SELECT ... FOR UPDATE para evitar sobreventas
-- por concurrencia, valida usuario/estado/stock, crea la orden en estado
-- 'RESERVADA' (con 5 min de expiración) y descuenta el inventario disponible.
-- =============================================================================
CREATE OR REPLACE PROCEDURE pr_reservar_lote(
    p_id_lote     INT,
    p_id_usuario  INT,
    p_cantidad    INT,
    p_metodo_pago VARCHAR
)
LANGUAGE plpgsql AS $$
DECLARE
    v_stock_disp     INT;
    v_precio_vigente NUMERIC(10,2);
    v_estado_lote    VARCHAR(20);
    v_usuario_activo BOOLEAN;
BEGIN
    -- Validar cantidad solicitada positiva
    IF p_cantidad <= 0 THEN
        RAISE EXCEPTION 'La cantidad solicitada debe ser mayor a cero (recibido: %)', p_cantidad;
    END IF;

    -- Verificar existencia y estado activo del usuario
    SELECT activo INTO v_usuario_activo
      FROM usuarios
     WHERE id_usuario = p_id_usuario;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'El usuario % no existe', p_id_usuario;
    END IF;

    IF NOT v_usuario_activo THEN
        RAISE EXCEPTION 'El usuario % se encuentra inactivo y no puede realizar reservas', p_id_usuario;
    END IF;

    -- Bloquear fila del lote (FOR UPDATE) para prevenir condiciones de carrera
    SELECT stock_disponible, precio_vigente, estado_lote
      INTO v_stock_disp, v_precio_vigente, v_estado_lote
      FROM lotes_excedentes
     WHERE id_lote = p_id_lote
       FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'El lote % no existe', p_id_lote;
    END IF;

    -- Validar que el lote esté disponible para reservas o donaciones
    IF v_estado_lote NOT IN ('ACTIVO', 'VENTANA_DONACION') THEN
        RAISE EXCEPTION 'El lote % no admite reservas (estado actual: %)', p_id_lote, v_estado_lote;
    END IF;

    -- Validar disponibilidad de inventario suficiente
    IF v_stock_disp < p_cantidad THEN
        RAISE EXCEPTION 'Stock insuficiente en el lote %: disponibles %, solicitados %',
            p_id_lote, v_stock_disp, p_cantidad;
    END IF;

    -- Insertar la orden congelando el precio vigente (dispara trigger BEFORE RN-08)
    INSERT INTO ordenes_rescate (
        id_lote, id_usuario, cantidad, precio_unitario, metodo_pago,
        estado_orden, fecha_reserva, fecha_expiracion
    ) VALUES (
        p_id_lote, p_id_usuario, p_cantidad, v_precio_vigente, p_metodo_pago,
        'RESERVADA', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP + INTERVAL '5 minutes'
    );

    -- Descontar stock y marcar el lote como AGOTADO si llega a cero
    UPDATE lotes_excedentes
       SET stock_disponible = stock_disponible - p_cantidad,
           estado_lote = CASE
                             WHEN (stock_disponible - p_cantidad) = 0 THEN 'AGOTADO'
                             ELSE estado_lote
                         END
     WHERE id_lote = p_id_lote;
END;
$$;


-- =============================================================================
-- PROCEDIMIENTO: pr_actualizar_precio_dinamico (RF-05)
-- Aplica una reducción porcentual sobre el precio_vigente de un lote ACTIVO,
-- respetando el piso definido en precio_minimo. Al actualizar el precio,
-- dispara automáticamente trg_auditar_cambio_precio (RN-09).
-- =============================================================================
CREATE OR REPLACE PROCEDURE pr_actualizar_precio_dinamico(
    p_id_lote              INT,
    p_porcentaje_descuento NUMERIC
)
LANGUAGE plpgsql AS $$
DECLARE
    v_precio_vigente NUMERIC(10,2);
    v_precio_minimo  NUMERIC(10,2);
    v_precio_nuevo   NUMERIC(10,2);
    v_estado_lote    VARCHAR(20);
BEGIN
    -- Validar rango lógico del porcentaje de descuento
    IF p_porcentaje_descuento <= 0 OR p_porcentaje_descuento >= 100 THEN
        RAISE EXCEPTION 'El porcentaje de descuento (%) debe estar entre 0 y 100', p_porcentaje_descuento;
    END IF;

    -- Bloquear el lote para evitar cambios tarifarios simultáneos inconsistentes
    SELECT precio_vigente, precio_minimo, estado_lote
      INTO v_precio_vigente, v_precio_minimo, v_estado_lote
      FROM lotes_excedentes
     WHERE id_lote = p_id_lote
       FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'El lote % no existe', p_id_lote;
    END IF;

    IF v_estado_lote <> 'ACTIVO' THEN
        RAISE EXCEPTION 'Solo se puede recalcular el precio de lotes en estado ACTIVO (lote % esta en %)',
            p_id_lote, v_estado_lote;
    END IF;

    -- Calcular nuevo precio y asegurar que no baje del precio_minimo
    v_precio_nuevo := ROUND(v_precio_vigente * (1 - (p_porcentaje_descuento / 100.0)), 2);

    IF v_precio_nuevo < v_precio_minimo THEN
        v_precio_nuevo := v_precio_minimo;
    END IF;

    IF v_precio_nuevo = v_precio_vigente THEN
        RAISE EXCEPTION 'El lote % ya alcanzo su precio minimo permitido (%)', p_id_lote, v_precio_minimo;
    END IF;

    -- Actualizar precio vigente (dispara trigger AFTER RN-09)
    UPDATE lotes_excedentes
       SET precio_vigente = v_precio_nuevo
     WHERE id_lote = p_id_lote;
END;
$$;


-- =============================================================================
-- PROCEDIMIENTO: pr_confirmar_entrega (RF-10)
-- Valida el código de retiro presentado en el comercio para una orden PAGADA
-- y actualiza su estado a 'ENTREGADA', disparando automáticamente el trigger
-- trg_actualizar_metricas_impacto (RN-10).
-- =============================================================================
CREATE OR REPLACE PROCEDURE pr_confirmar_entrega(
    p_id_orden      INT,
    p_codigo_retiro VARCHAR
)
LANGUAGE plpgsql AS $$
DECLARE
    v_estado_actual VARCHAR(15);
    v_codigo_real   VARCHAR(15);
BEGIN
    -- Bloquear la orden para evitar doble confirmación concurrente
    SELECT estado_orden, codigo_retiro
      INTO v_estado_actual, v_codigo_real
      FROM ordenes_rescate
     WHERE id_orden = p_id_orden
       FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'La orden de rescate % no existe', p_id_orden;
    END IF;

    -- Verificar que la orden esté pagada antes de entregarla
    IF v_estado_actual <> 'PAGADA' THEN
        RAISE EXCEPTION 'La orden % no puede entregarse porque su estado actual es % (se requiere PAGADA)',
            p_id_orden, v_estado_actual;
    END IF;

    -- Verificar coincidencia exacta del código de retiro
    IF v_codigo_real IS DISTINCT FROM p_codigo_retiro THEN
        RAISE EXCEPTION 'El codigo de retiro (%) no coincide con el registrado para la orden %',
            p_codigo_retiro, p_id_orden;
    END IF;

    -- Marcar orden como ENTREGADA (dispara trigger AFTER RN-10)
    UPDATE ordenes_rescate
       SET estado_orden = 'ENTREGADA'
     WHERE id_orden = p_id_orden;
END;
$$;