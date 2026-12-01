INSERT INTO zonas (nombre, localidad) VALUES
('Chapinero Central', 'Chapinero'),
('Zona T', 'Chapinero'),
('Usaquen Centro', 'Usaquen'),
('Park Way', 'Teusaquillo'),
('Cedritos', 'Usaquen'),
('Modelia', 'Fontibon');

INSERT INTO categorias_comercio (nombre, descripcion) VALUES
('Panaderia y Pasteleria', 'Panes artesanales, hojaldres, tortas y productos de horneo diario'),
('Restaurante Casual', 'Almuerzos ejecutivos, platos fuertes y menus del dia preparados'),
('Cafeteria y Brunch', 'Sandwiches, wraps, ensaladas frescas y reposteria de vitrina'),
('Supermercado Local', 'Frutas, verduras, lacteos y abarrotes proximos a fecha de consumo'),
('Sushi y Comida Asiatica', 'Rolls frescos, bowls de arroz y entradas orientales del turno'),
('Pizzeria Artesanal', 'Porciones y pizzas completas horneadas en el turno de la tarde');

INSERT INTO usuarios (nombre_completo, email, password_hash, telefono, rol, activo, fecha_registro) VALUES
('Santiago Alfonso', 'santiago.admin@ecobite.co', '$2a$10$hA1bc8901234567890admin1', '3102345671', 'ADMIN', true, '2026-01-10 08:00:00'),
('Mariana Valderrama', 'contacto@masamadre.co', '$2a$10$hA1bc8901234567890comer1', '3113456782', 'COMERCIO', true, '2026-01-12 09:15:00'),
('Esteban Restrepo', 'gerencia@huertourbano.co', '$2a$10$hA1bc8901234567890comer2', '3124567893', 'COMERCIO', true, '2026-01-14 10:30:00'),
('Catalina Londoño', 'admin@aromadeorigen.co', '$2a$10$hA1bc8901234567890comer3', '3135678904', 'COMERCIO', true, '2026-01-15 11:00:00'),
('Jorge Enrique Pardo', 'operaciones@frescolocal.co', '$2a$10$hA1bc8901234567890comer4', '3146789015', 'COMERCIO', true, '2026-01-18 14:20:00'),
('Kenji Takahashi', 'ventas@sushikoi.co', '$2a$10$hA1bc8901234567890comer5', '3157890126', 'COMERCIO', true, '2026-01-20 15:45:00'),
('Luigi Fornari', 'horno@fornodipietra.co', '$2a$10$hA1bc8901234567890comer6', '3168901237', 'COMERCIO', false, '2026-01-22 16:10:00'),
('Fundacion Alimento Solidario', 'logistica@alimentosolidario.org', '$2a$10$hA1bc8901234567890ong001', '3179012348', 'ONG', true, '2026-01-25 08:30:00'),
('Red Comunitaria Comedores Bogota', 'coordinacion@comedoresbogota.org', '$2a$10$hA1bc8901234567890ong002', '3180123459', 'ONG', true, '2026-01-26 09:00:00'),
('Corporacion Manos que Nutren', 'rescates@manosquenutren.org', '$2a$10$hA1bc8901234567890ong003', '3191234560', 'ONG', true, '2026-01-28 10:15:00'),
('Asociacion Esperanza Viva', 'contacto@esperanzaviva.org', '$2a$10$hA1bc8901234567890ong004', '3202345671', 'ONG', true, '2026-02-01 11:40:00'),
('Colectivo Nutricion Infantil Sur', 'apoyo@nutricionsur.org', '$2a$10$hA1bc8901234567890ong005', '3213456782', 'ONG', true, '2026-02-03 13:00:00'),
('Laura Sofia Gomez', 'laura.gomez@correo.co', '$2a$10$hA1bc8901234567890cons01', '3004567891', 'CONSUMIDOR', true, '2026-02-05 17:20:00'),
('Carlos Andres Ramirez', 'carlos.ramirez@correo.co', '$2a$10$hA1bc8901234567890cons02', '3015678902', 'CONSUMIDOR', true, '2026-02-06 18:10:00'),
('Valentina Morales', 'valentina.morales@correo.co', '$2a$10$hA1bc8901234567890cons03', '3026789013', 'CONSUMIDOR', true, '2026-02-07 12:30:00'),
('Diego Alejandro Mendoza', 'diego.mendoza@correo.co', '$2a$10$hA1bc8901234567890cons04', '3047890124', 'CONSUMIDOR', true, '2026-02-08 19:05:00'),
('Camila Andrea Torres', 'camila.torres@correo.co', '$2a$10$hA1bc8901234567890cons05', '3058901235', 'CONSUMIDOR', true, '2026-02-10 20:00:00'),
('Nicolas Felipe Rojas', 'nicolas.rojas@correo.co', '$2a$10$hA1bc8901234567890cons06', '3069012346', 'CONSUMIDOR', true, '2026-02-12 14:50:00');

INSERT INTO comercios (id_usuario, id_zona, id_categoria, nit, razon_social, direccion, telefono, hora_cierre, verificado) VALUES
(2, 1, 1, '900123456-1', 'Panaderia Artesanal Masa Madre SAS', 'Calle 57 # 9-42', '6012345671', '21:00:00', true),
(3, 2, 2, '900234567-2', 'Restaurante El Huerto Urbano SAS', 'Carrera 12 # 83-18', '6013456782', '22:00:00', true),
(4, 3, 3, '900345678-3', 'Cafeteria Aroma de Origen Ltda', 'Carrera 6 # 118-25', '6014567893', '20:30:00', true),
(5, 4, 4, '900456789-4', 'Supermercado Fresco Local SAS', 'Carrera 24 # 39-10', '6015678904', '21:30:00', true),
(6, 5, 5, '900567890-5', 'Sushi Koi Cocina Oriental SAS', 'Calle 140 # 11-45', '6016789015', '22:30:00', true),
(7, 6, 6, '900678901-6', 'Pizzeria Forno di Pietra SAS', 'Carrera 75 # 24C-12', '6017890126', '21:30:00', false);

INSERT INTO organizaciones_ong (id_usuario, nit, nombre_entidad, direccion, verificada) VALUES
(8, '800111222-1', 'Fundacion Alimento Solidario', 'Calle 45 # 16-30', true),
(9, '800222333-2', 'Red Comunitaria Comedores Bogota', 'Carrera 10 # 22-15', true),
(10, '800333444-3', 'Corporacion Manos que Nutren', 'Calle 127 # 19-50', true),
(11, '800444555-4', 'Asociacion Esperanza Viva', 'Avenida Caracas # 36-12', true),
(12, '800555666-5', 'Colectivo Nutricion Infantil Sur', 'Carrera 27 # 18-40 Sur', false);

INSERT INTO lotes_excedentes (id_comercio, titulo, peso_gramos, stock_inicial, stock_disponible, precio_original, precio_base, precio_minimo, precio_vigente, ventana_inicio, ventana_fin, estado_lote) VALUES
(1, 'Caja Sorpresa Hogazas Masa Madre y Croissants', 900, 8, 4, 32000.00, 16000.00, 9000.00, 14000.00, '2026-03-10 19:00:00', '2026-03-10 21:00:00', 'ACTIVO'),
(2, 'Combo Almuerzos Ejecutivos Proteina y Ensalada', 1200, 6, 2, 42000.00, 20000.00, 12000.00, 16000.00, '2026-03-10 19:30:00', '2026-03-10 22:00:00', 'ACTIVO'),
(3, 'Pack Sandwiches Ciabatta y Muffins de Arandanos', 650, 5, 3, 28000.00, 14000.00, 8000.00, 12000.00, '2026-03-10 18:30:00', '2026-03-10 20:30:00', 'ACTIVO'),
(4, 'Canasta Familiar Frutas y Hortalizas Maduras', 2500, 10, 5, 38000.00, 18000.00, 9500.00, 15000.00, '2026-03-10 19:00:00', '2026-03-10 21:30:00', 'ACTIVO'),
(5, 'Bandeja Mixta 20 Bocados Sushi del Turno', 750, 4, 0, 54000.00, 26000.00, 15000.00, 22000.00, '2026-03-09 20:00:00', '2026-03-09 22:30:00', 'AGOTADO'),
(1, 'Bolsa Panes Integrales y Pasteleria de Hojaldre', 800, 6, 3, 26000.00, 13000.00, 7000.00, 0.00, '2026-03-10 20:30:00', '2026-03-10 21:00:00', 'VENTANA_DONACION'),
(2, 'Bowls Vegetarianos de Quinoa y Vegetales Asados', 1000, 5, 2, 36000.00, 18000.00, 10000.00, 0.00, '2026-03-10 21:30:00', '2026-03-10 22:00:00', 'VENTANA_DONACION'),
(3, 'Porciones Tarta de Zanahoria y Quiche de Espinaca', 550, 4, 4, 24000.00, 12000.00, 6500.00, 12000.00, '2026-03-10 18:00:00', '2026-03-10 20:30:00', 'ACTIVO');

INSERT INTO ordenes_rescate (id_lote, id_usuario, cantidad, precio_unitario, metodo_pago, estado_orden, codigo_retiro, fecha_reserva, fecha_expiracion) VALUES
(1, 13, 2, 16000.00, 'PSE', 'ENTREGADA', 'ECO-1001', '2026-03-10 19:05:00', '2026-03-10 19:10:00'),
(1, 14, 1, 15000.00, 'TARJETA', 'ENTREGADA', 'ECO-1002', '2026-03-10 19:20:00', '2026-03-10 19:25:00'),
(1, 15, 1, 14000.00, 'NEQUI', 'PAGADA', 'ECO-1003', '2026-03-10 19:40:00', '2026-03-10 19:45:00'),
(2, 16, 2, 20000.00, 'TARJETA', 'ENTREGADA', 'ECO-1004', '2026-03-10 19:35:00', '2026-03-10 19:40:00'),
(2, 17, 1, 18000.00, 'PSE', 'ENTREGADA', 'ECO-1005', '2026-03-10 20:00:00', '2026-03-10 20:05:00'),
(2, 18, 1, 16000.00, 'NEQUI', 'PAGADA', 'ECO-1006', '2026-03-10 20:15:00', '2026-03-10 20:20:00'),
(3, 13, 1, 14000.00, 'NEQUI', 'ENTREGADA', 'ECO-1007', '2026-03-10 18:40:00', '2026-03-10 18:45:00'),
(3, 14, 1, 12000.00, 'TARJETA', 'RESERVADA', NULL, '2026-03-10 19:10:00', '2026-03-10 19:15:00'),
(3, 15, 1, 14000.00, NULL, 'EXPIRADA', NULL, '2026-03-10 18:50:00', '2026-03-10 18:55:00'),
(4, 16, 2, 18000.00, 'PSE', 'ENTREGADA', 'ECO-1008', '2026-03-10 19:10:00', '2026-03-10 19:15:00'),
(4, 17, 2, 16500.00, 'TARJETA', 'ENTREGADA', 'ECO-1009', '2026-03-10 19:45:00', '2026-03-10 19:50:00'),
(4, 18, 1, 15000.00, 'NEQUI', 'PAGADA', 'ECO-1010', '2026-03-10 20:10:00', '2026-03-10 20:15:00'),
(4, 13, 1, 18000.00, NULL, 'CANCELADA', NULL, '2026-03-10 19:12:00', '2026-03-10 19:17:00'),
(5, 14, 2, 26000.00, 'TARJETA', 'ENTREGADA', 'ECO-1011', '2026-03-09 20:10:00', '2026-03-09 20:15:00'),
(5, 15, 1, 24000.00, 'PSE', 'ENTREGADA', 'ECO-1012', '2026-03-09 20:40:00', '2026-03-09 20:45:00'),
(5, 16, 1, 22000.00, 'NEQUI', 'ENTREGADA', 'ECO-1013', '2026-03-09 21:05:00', '2026-03-09 21:10:00'),
(6, 8, 2, 0.00, 'DONACION', 'ENTREGADA', 'ECO-1014', '2026-03-10 20:32:00', '2026-03-10 20:37:00'),
(6, 9, 1, 0.00, 'DONACION', 'PAGADA', 'ECO-1015', '2026-03-10 20:35:00', '2026-03-10 20:40:00'),
(7, 10, 2, 0.00, 'DONACION', 'ENTREGADA', 'ECO-1016', '2026-03-10 21:33:00', '2026-03-10 21:38:00'),
(7, 11, 1, 0.00, 'DONACION', 'RESERVADA', NULL, '2026-03-10 21:36:00', '2026-03-10 21:41:00'),
(8, 17, 1, 12000.00, NULL, 'EXPIRADA', NULL, '2026-03-10 18:15:00', '2026-03-10 18:20:00'),
(8, 18, 1, 12000.00, 'NEQUI', 'ENTREGADA', 'ECO-1017', '2026-03-10 18:30:00', '2026-03-10 18:35:00');

INSERT INTO historial_precios (id_lote, precio_anterior, precio_nuevo, stock_momento, fecha_cambio) VALUES
(1, 16000.00, 15000.00, 6, '2026-03-10 19:15:00'),
(1, 15000.00, 14000.00, 5, '2026-03-10 19:35:00'),
(2, 20000.00, 18000.00, 4, '2026-03-10 19:50:00'),
(2, 18000.00, 16000.00, 3, '2026-03-10 20:10:00'),
(3, 14000.00, 12000.00, 4, '2026-03-10 19:00:00'),
(4, 18000.00, 16500.00, 8, '2026-03-10 19:30:00'),
(4, 16500.00, 15000.00, 6, '2026-03-10 20:00:00'),
(5, 26000.00, 24000.00, 2, '2026-03-09 20:30:00'),
(6, 13000.00, 0.00, 6, '2026-03-10 20:30:00'),
(7, 18000.00, 0.00, 5, '2026-03-10 21:30:00');

INSERT INTO metricas_impacto (id_comercio, anio, mes, kg_rescatados, co2_evitado_kg, ingresos_recuperados) VALUES
(1, 2026, 2, 42.50, 106.25, 680000.00),
(2, 2026, 2, 58.80, 147.00, 940000.00),
(3, 2026, 2, 31.20, 78.00, 495000.00),
(4, 2026, 2, 95.00, 237.50, 720000.00),
(5, 2026, 2, 27.00, 67.50, 810000.00),
(1, 2026, 3, 4.30, 10.75, 47000.00),
(2, 2026, 3, 5.60, 14.00, 58000.00),
(3, 2026, 3, 1.20, 3.00, 26000.00),
(4, 2026, 3, 10.00, 25.00, 69000.00),
(5, 2026, 3, 3.00, 7.50, 98000.00);

INSERT INTO calificaciones (id_orden, puntaje, comentario, fecha) VALUES
(1, 5, 'Pan de masa madre muy fresco y excelente atencion en mostrador.', '2026-03-10 20:00:00'),
(2, 4, 'Buena cantidad por el precio de rescate, entrega rapida.', '2026-03-10 20:10:00'),
(4, 5, 'Almuerzos completos y bien empacados, valio totalmente la pena.', '2026-03-10 20:30:00'),
(7, 5, 'El sandwich ciabatta estaba recien hecho, super recomendado.', '2026-03-10 19:20:00'),
(10, 4, 'Frutas maduras ideales para jugo y buen peso en la canasta.', '2026-03-10 20:05:00'),
(14, 5, 'Rollos de sushi frescos y entrega puntual con el codigo.', '2026-03-09 21:30:00'),
(17, 5, 'Donacion entregada en perfecto estado para el comedor comunitario.', '2026-03-10 21:15:00');