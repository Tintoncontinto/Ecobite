-- RN-08 · Trigger BEFORE para validar que lotes en donacion solo sean reservados por ONGs verificadas
CREATE OR REPLACE FUNCTION fn_validar_reserva_donacion()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
DECLARE
    v_estado_lote VARCHAR(20);
    v_rol_usuario VARCHAR(15);
    v_ong_verif   BOOLEAN;
BEGIN
    SELECT estado_lote INTO v_estado_lote
      FROM lotes_excedentes
     WHERE id_lote = NEW.id_lote;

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

        NEW.precio_unitario := 0.00;
        NEW.metodo_pago := 'DONACION';
    END IF;

    RETURN NEW;
END;
$$;

CREATE OR REPLACE TRIGGER trg_validar_reserva_donacion
BEFORE INSERT OR UPDATE ON ordenes_rescate
FOR EACH ROW EXECUTE FUNCTION fn_validar_reserva_donacion();

-- RN-09 · Trigger AFTER para registrar cada cambio de precio en historial_precios
CREATE OR REPLACE FUNCTION fn_auditar_cambio_precio()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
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

-- RN-10 · Trigger AFTER para consolidar metricas de impacto cuando una orden pasa a ENTREGADA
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
    SELECT id_comercio, peso_gramos
      INTO v_id_comercio, v_peso_gramos
      FROM lotes_excedentes
     WHERE id_lote = NEW.id_lote;

    v_kg_orden  := ROUND((v_peso_gramos * NEW.cantidad) / 1000.0, 2);
    v_co2_orden := ROUND(v_kg_orden * 2.50, 2);
    v_ingreso   := ROUND(NEW.cantidad * NEW.precio_unitario, 2);
    v_anio      := EXTRACT(YEAR FROM CURRENT_TIMESTAMP)::INT;
    v_mes       := EXTRACT(MONTH FROM CURRENT_TIMESTAMP)::INT;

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

-- RF-06 · Caso de uso 1: Reservar lote de excedentes con bloqueo FOR UPDATE y descuento de stock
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
    IF p_cantidad <= 0 THEN
        RAISE EXCEPTION 'La cantidad solicitada debe ser mayor a cero (recibido: %)', p_cantidad;
    END IF;

    SELECT activo INTO v_usuario_activo
      FROM usuarios
     WHERE id_usuario = p_id_usuario;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'El usuario % no existe', p_id_usuario;
    END IF;

    IF NOT v_usuario_activo THEN
        RAISE EXCEPTION 'El usuario % se encuentra inactivo y no puede realizar reservas', p_id_usuario;
    END IF;

    SELECT stock_disponible, precio_vigente, estado_lote
      INTO v_stock_disp, v_precio_vigente, v_estado_lote
      FROM lotes_excedentes
     WHERE id_lote = p_id_lote
       FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'El lote % no existe', p_id_lote;
    END IF;

    IF v_estado_lote NOT IN ('ACTIVO', 'VENTANA_DONACION') THEN
        RAISE EXCEPTION 'El lote % no admite reservas (estado actual: %)', p_id_lote, v_estado_lote;
    END IF;

    IF v_stock_disp < p_cantidad THEN
        RAISE EXCEPTION 'Stock insuficiente en el lote %: disponibles %, solicitados %',
            p_id_lote, v_stock_disp, p_cantidad;
    END IF;

    INSERT INTO ordenes_rescate (
        id_lote, id_usuario, cantidad, precio_unitario, metodo_pago,
        estado_orden, fecha_reserva, fecha_expiracion
    ) VALUES (
        p_id_lote, p_id_usuario, p_cantidad, v_precio_vigente, p_metodo_pago,
        'RESERVADA', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP + INTERVAL '5 minutes'
    );

    UPDATE lotes_excedentes
       SET stock_disponible = stock_disponible - p_cantidad,
           estado_lote = CASE
                             WHEN (stock_disponible - p_cantidad) = 0 THEN 'AGOTADO'
                             ELSE estado_lote
                         END
     WHERE id_lote = p_id_lote;
END;
$$;

-- RF-05 · Caso de uso 2: Recalcular precio dinamico de un lote respetando precio_minimo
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
    IF p_porcentaje_descuento <= 0 OR p_porcentaje_descuento >= 100 THEN
        RAISE EXCEPTION 'El porcentaje de descuento (%) debe estar entre 0 y 100', p_porcentaje_descuento;
    END IF;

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

    v_precio_nuevo := ROUND(v_precio_vigente * (1 - (p_porcentaje_descuento / 100.0)), 2);

    IF v_precio_nuevo < v_precio_minimo THEN
        v_precio_nuevo := v_precio_minimo;
    END IF;

    IF v_precio_nuevo = v_precio_vigente THEN
        RAISE EXCEPTION 'El lote % ya alcanzo su precio minimo permitido (%)', p_id_lote, v_precio_minimo;
    END IF;

    UPDATE lotes_excedentes
       SET precio_vigente = v_precio_nuevo
     WHERE id_lote = p_id_lote;
END;
$$;

-- RF-10 · Caso de uso 3: Confirmar entrega presencial validando codigo de retiro
CREATE OR REPLACE PROCEDURE pr_confirmar_entrega(
    p_id_orden      INT,
    p_codigo_retiro VARCHAR
)
LANGUAGE plpgsql AS $$
DECLARE
    v_estado_actual VARCHAR(15);
    v_codigo_real   VARCHAR(15);
BEGIN
    SELECT estado_orden, codigo_retiro
      INTO v_estado_actual, v_codigo_real
      FROM ordenes_rescate
     WHERE id_orden = p_id_orden
       FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'La orden de rescate % no existe', p_id_orden;
    END IF;

    IF v_estado_actual <> 'PAGADA' THEN
        RAISE EXCEPTION 'La orden % no puede entregarse porque su estado actual es % (se requiere PAGADA)',
            p_id_orden, v_estado_actual;
    END IF;

    IF v_codigo_real IS DISTINCT FROM p_codigo_retiro THEN
        RAISE EXCEPTION 'El codigo de retiro (%) no coincide con el registrado para la orden %',
            p_codigo_retiro, p_id_orden;
    END IF;

    UPDATE ordenes_rescate
       SET estado_orden = 'ENTREGADA'
     WHERE id_orden = p_id_orden;
END;
$$;