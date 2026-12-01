# EcoBite - Plataforma de Rescate de Excedentes Alimentarios

## 1. Descripcion del sistema

**EcoBite** es una plataforma de gestion, valoracion dinamica y rescate de excedentes alimentarios en tiempo real disenada para reducir el desperdicio de comida en entornos urbanos. El sistema conecta a **comercios gastronomicos aliados** (panaderias, restaurantes, cafeterias y supermercados) con **consumidores locales** interesados en adquirir lotes a precio reducido y **organizaciones sociales (ONGs) verificadas** que rescatan excedentes gratuitos en ventanas de donacion.

## 2. Requerimientos funcionales implementados

1. **Gestion CRUD completa (5 entidades):** Administracion de zonas geograficas, categorias de comercio, usuarios, comercios aliados y lotes de excedentes con codigos HTTP estandar (`200`, `201`, `204`, `404`, `409`).
2. **Reserva transaccional de lotes (RF-06 - Caso de uso principal):** Reserva atomica de unidades con bloqueo de fila (`SELECT ... FOR UPDATE`), validacion de stock y descuento inmediato de inventario.
3. **Control de ventana de donacion (RN-08):** Validacion automatica mediante trigger `BEFORE` que impide que usuarios distintos a ONGs verificadas reserven lotes en estado `VENTANA_DONACION`.
4. **Recalculo de precio dinamico (RF-05):** Procedimiento almacenado que aplica descuentos porcentuales a lotes activos respetando el `precio_minimo` configurado.
5. **Auditoria de historial de precios (RN-09):** Registro automatico e inmutable en `historial_precios` cada vez que cambia el precio vigente de un lote (trigger `AFTER`).
6. **Confirmacion de entrega con codigo de retiro (RF-10):** Validacion del codigo alfanumerico en mostrador para transicionar ordenes pagadas a estado `ENTREGADA`.
7. **Consolidacion de metricas de impacto (RN-10):** Calculo y acumulacion automatica mensual de kilogramos rescatados, CO2 evitado e ingresos recuperados por comercio (trigger `AFTER`).
8. **Catalogo detallado de lotes disponibles:** Consulta simplificada mediante la vista relacional `vw_lotes_disponibles_detalle` con `INNER JOIN` entre lotes, comercios, zonas y categorias.
9. **Deteccion de ofertas destacadas:** Consulta analitica con subconsulta para listar lotes activos cuyo precio vigente esta por debajo del promedio de su categoria.

## 3. Instalacion y configuracion

### Requisitos previos
* PostgreSQL 15+ y pgAdmin 4 (o `psql`)
* Java 17 (JDK 17)
* Maven 3.8+ o IntelliJ IDEA

### Pasos de despliegue
1. **Crear la base de datos** en PostgreSQL con el nombre `ecobite`.
2. **Ejecutar los scripts SQL** de la carpeta `/sql/` en orden estricto sobre la base vacia:
   * `sql/01_create.sql` (creacion de las 10 tablas, llaves y restricciones)
   * `sql/02_datos.sql` (carga de datos de prueba realistas)
   * `sql/03_procedimientos_triggers.sql` (3 procedimientos almacenados y 3 triggers)
   * `sql/04_vistas_indices.sql` (vista con JOINs y 3 indices justificados)
3. **Configurar la conexion** en `ecobite-api/src/main/resources/application.properties` (por defecto apunta a `jdbc:postgresql://localhost:5432/ecobite` con usuario `postgres` y contrasena `postgres`).
4. **Arrancar la API REST:**
   * Desde IntelliJ IDEA: abrir la carpeta `ecobite-api` como proyecto Maven y ejecutar `EcobiteApplication.java`.
   * Desde terminal:
     ```bash
     cd ecobite-api
     mvn spring-boot:run
     ```
5. **Abrir la interfaz web:** Ingresar desde el navegador a `http://localhost:8080`.

## 4. Diagrama Entidad-Relacion

![Diagrama ER EcoBite](docs/modelo_datos_ecobite.png)

*(El diagrama coincide con las 10 tablas normalizadas definidas en `sql/01_create.sql`).*

## 5. Endpoints principales

| Metodo | URL | Descripcion |
| :--- | :--- | :--- |
| `GET / POST / PUT / DELETE` | `/api/zonas` y `/api/zonas/{id}` | CRUD completo de zonas geograficas |
| `GET / POST / PUT / DELETE` | `/api/categorias` y `/api/categorias/{id}` | CRUD completo de categorias de comercio |
| `GET / POST / PUT / DELETE` | `/api/usuarios` y `/api/usuarios/{id}` | CRUD completo de usuarios del sistema |
| `GET / POST / PUT / DELETE` | `/api/comercios` y `/api/comercios/{id}` | CRUD completo de comercios aliados |
| `GET / POST / PUT / DELETE` | `/api/lotes` y `/api/lotes/{id}` | CRUD completo de lotes de excedentes |
| `POST` | `/api/ordenes/reservar` | **Caso de uso principal (RF-06):** Ejecuta `CALL pr_reservar_lote(...)` en una sola transaccion |
| `PUT` | `/api/lotes/{id}/precio-dinamico` | Ejecuta `CALL pr_actualizar_precio_dinamico(...)` y dispara auditoria (RN-09) |
| `PUT` | `/api/ordenes/{id}/entregar` | Ejecuta `CALL pr_confirmar_entrega(...)` y actualiza metricas de impacto (RN-10) |
| `GET` | `/api/lotes/disponibles` | Consulta la vista `vw_lotes_disponibles_detalle` (R6) |
| `GET` | `/api/lotes/ofertas-destacadas` | Ejecuta consulta con subconsulta sobre precios por debajo del promedio (R5) |
| `GET` | `/api/lotes/{id}/historial-precios` | Lista el historial de cambios de precio auditados para un lote |

## 6. Integrantes del grupo

| Nombre | Codigo | Rol en el proyecto |
| :--- | :--- | :--- |
| Santiago Alfonso Arias | 20222020093 | Diseno de base de datos, PL/pgSQL, API REST en Spring Boot e interfaz web |
