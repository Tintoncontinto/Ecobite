# EcoBite — Plataforma de Rescate de Excedentes Alimentarios

## Descripción del sistema

**EcoBite** es una plataforma web y API REST orientada al rescate de excedentes alimentarios en tiempo real que conecta comercios locales (panaderías, restaurantes, cafeterías y supermercados) con consumidores y organizaciones sin ánimo de lucro (ONG) verificadas antes de la hora de cierre. El sistema gestiona inventario perecedero con bloqueo pesimista contra sobreventas, aplica precios dinámicos con auditoría histórica, habilita ventanas exclusivas de donación gratuita para ONG y acumula métricas automáticas de kilogramos rescatados, emisiones de CO2 evitadas e ingresos recuperados.

---

## Requerimientos funcionales implementados

1. **Gestión de zonas geográficas y categorías de comercio:** administración CRUD completa para organizar la cobertura y clasificación de comercios.
2. **Gestión de usuarios y control de roles:** registro, consulta, actualización y eliminación de usuarios con roles `ADMIN`, `COMERCIO`, `CONSUMIDOR` y `ONG`, y control de estado activo.
3. **Administración de comercios aliados:** CRUD de comercios vinculados a su usuario administrador, zona, categoría, NIT único y hora de cierre.
4. **Publicación y control de lotes de excedentes:** CRUD de lotes con restricciones de coherencia de precios (`precio_minimo <= precio_base < precio_original`), stock disponible y ventana horaria.
5. **Catálogo de lotes disponibles en tiempo real:** consulta enriquecida mediante la vista SQL `vw_lotes_disponibles_detalle` (con `JOIN` entre lotes, comercios, zonas y categorías) con búsqueda y filtros en la interfaz web.
6. **Detección de ofertas destacadas:** consulta con subconsulta escalar que identifica los lotes activos cuyo precio vigente es menor o igual al promedio del mercado actual.
7. **Reserva atómica de lotes con control de concurrencia (Caso de uso principal):** ejecución transaccional mediante `CALL pr_reservar_lote(...)` con `SELECT ... FOR UPDATE` para evitar sobreventas, descontando inventario y cambiando el estado a `AGOTADO` cuando llega a cero.
8. **Protección automática de ventanas de donación:** trigger `BEFORE INSERT OR UPDATE` (`trg_validar_reserva_donacion`) que rechaza reservas sobre lotes en estado `VENTANA_DONACION` si el usuario no es una ONG verificada, y fuerza el precio a `$0` y método `DONACION`.
9. **Ajuste dinámico de precios con auditoría:** procedimiento `pr_actualizar_precio_dinamico(...)` que aplica rebajas porcentuales respetando el `precio_minimo`, disparando el trigger `AFTER UPDATE` (`trg_auditar_cambio_precio`) para registrar la trazabilidad en `historial_precios`.
10. **Flujo de pago, confirmación de entrega e impacto ambiental:** registro de pago con generación de código único de retiro (`RET-XXXXX`) y confirmación de entrega mediante `pr_confirmar_entrega(...)`, disparando el trigger `AFTER UPDATE` (`trg_actualizar_metricas_impacto`) para acumular kg rescatados, CO2 evitado e ingresos recuperados.

---

## Diagrama Entidad-Relación

```mermaid
erDiagram
    zonas {
        SERIAL id_zona PK
        VARCHAR nombre UK
        VARCHAR localidad
    }
    categorias_comercio {
        SERIAL id_categoria PK
        VARCHAR nombre UK
        VARCHAR descripcion
    }
    usuarios {
        SERIAL id_usuario PK
        VARCHAR nombre_completo
        VARCHAR email UK
        VARCHAR password_hash
        VARCHAR telefono
        VARCHAR rol
        BOOLEAN activo
        TIMESTAMP fecha_registro
    }
    comercios {
        SERIAL id_comercio PK
        INT id_usuario FK "UNIQUE"
        INT id_zona FK
        INT id_categoria FK
        VARCHAR nit UK
        VARCHAR razon_social
        VARCHAR direccion
        VARCHAR telefono
        TIME hora_cierre
        BOOLEAN verificado
    }
    organizaciones_ong {
        SERIAL id_ong PK
        INT id_usuario FK "UNIQUE"
        VARCHAR nit UK
        VARCHAR nombre_entidad
        VARCHAR direccion
        BOOLEAN verificada
    }
    lotes_excedentes {
        SERIAL id_lote PK
        INT id_comercio FK
        VARCHAR titulo
        INT peso_gramos
        INT stock_inicial
        INT stock_disponible
        NUMERIC precio_original
        NUMERIC precio_base
        NUMERIC precio_minimo
        NUMERIC precio_vigente
        TIMESTAMP ventana_inicio
        TIMESTAMP ventana_fin
        VARCHAR estado_lote
    }
    ordenes_rescate {
        SERIAL id_orden PK
        INT id_lote FK
        INT id_usuario FK
        INT cantidad
        NUMERIC precio_unitario
        VARCHAR metodo_pago
        VARCHAR estado_orden
        VARCHAR codigo_retiro UK
        TIMESTAMP fecha_reserva
        TIMESTAMP fecha_expiracion
    }
    historial_precios {
        SERIAL id_historial PK
        INT id_lote FK
        NUMERIC precio_anterior
        NUMERIC precio_nuevo
        INT stock_momento
        TIMESTAMP fecha_cambio
    }
    metricas_impacto {
        SERIAL id_metrica PK
        INT id_comercio FK
        INT anio
        INT mes
        NUMERIC kg_rescatados
        NUMERIC co2_evitado_kg
        NUMERIC ingresos_recuperados
    }
    calificaciones {
        SERIAL id_calificacion PK
        INT id_orden FK "UNIQUE"
        INT puntaje
        VARCHAR comentario
        TIMESTAMP fecha
    }

    usuarios ||--o| comercios : "administra"
    usuarios ||--o| organizaciones_ong : "representa"
    zonas ||--o{ comercios : "ubica"
    categorias_comercio ||--o{ comercios : "clasifica"
    comercios ||--o{ lotes_excedentes : "publica"
    comercios ||--o{ metricas_impacto : "acumula"
    lotes_excedentes ||--o{ ordenes_rescate : "recibe"
    usuarios ||--o{ ordenes_rescate : "solicita"
    lotes_excedentes ||--o{ historial_precios : "audita"
    ordenes_rescate ||--o| calificaciones : "recibe"
```

---

## Arquitectura interna de la aplicación

La aplicación sigue una arquitectura cliente-servidor en cuatro capas desacopladas donde la interfaz web nunca accede directamente a PostgreSQL, sino exclusivamente a través de la API REST en Spring Boot:

```mermaid
flowchart TB
    subgraph UI["1. Interfaz Web (HTML / CSS / JS · Puerto 8082)"]
        Roles["Selector de rol y sesión<br/>Consumidor · ONG · Comercio · Admin"]
        Fetch["Cliente Fetch API (app.js)<br/>Alertas y códigos HTTP 200/201/204/400/404/409"]
        Roles --> Fetch
    end

    subgraph API["2. API REST (Spring Boot 3.2.5)"]
        CrudCtrl["Controladores CRUD<br/>/api/zonas · /categorias · /usuarios · /comercios · /lotes"]
        ConsCtrl["ConsultaAvanzadaController<br/>/api/consultas/*"]
        OpCtrl["OperacionController<br/>/api/operaciones/*"]
        ErrHandler["ManejadorErrores (@RestControllerAdvice)<br/>Traduce PSQLException a 400 / 404 / 409"]
    end

    subgraph REPO["3. Capa de Acceso a Datos (JdbcTemplate)"]
        CrudRepo["Repositorios CRUD<br/>SQL parametrizado (?)"]
        ConsRepo["ConsultaAvanzadaRepository<br/>Vista + Subconsulta + Agregaciones"]
        OpRepo["OperacionRepository<br/>CALL procedimientos almacenados"]
    end

    subgraph DB["4. Base de Datos PostgreSQL (Eco-bite)"]
        Tables["10 Tablas relacionales<br/>PK · FK · UNIQUE · CHECK · Índices"]
        ViewSub["Vista vw_lotes_disponibles_detalle<br/>y Subconsulta ofertas destacadas"]
        Procs["Procedimientos almacenados<br/>pr_reservar_lote · pr_actualizar_precio_dinamico · pr_confirmar_entrega"]
        Trigs["Triggers<br/>BEFORE RN-08 · AFTER RN-09 · AFTER RN-10"]
    end

    Fetch -->|HTTP JSON| CrudCtrl
    Fetch -->|HTTP JSON| ConsCtrl
    Fetch -->|HTTP JSON| OpCtrl

    CrudCtrl --> CrudRepo
    ConsCtrl --> ConsRepo
    OpCtrl --> OpRepo

    CrudRepo --> Tables
    ConsRepo --> ViewSub
    ViewSub --> Tables
    OpRepo --> Procs
    Procs --> Tables
    Tables <--> Trigs

    CrudRepo -.->|Excepciones SQL| ErrHandler
    OpRepo -.->|RAISE EXCEPTION / FK / UNIQUE| ErrHandler
    ErrHandler -.->|JSON error| Fetch
```

* **Capa de presentación (`static/`):** carga perfiles reales desde `/api/usuarios` y adapta las vistas según el rol (catálogo y órdenes para Consumidor/ONG, publicación de lotes y entregas para Comercio, control total y CRUD para Admin).
* **Capa de controladores (`controller/`):** expone los endpoints REST, valida rutas y delega excepciones a `ManejadorErrores`, que convierte errores de negocio (`SQLSTATE P0001`) en `400`, recursos inexistentes en `404` y violaciones de integridad (`FK`/`UNIQUE`/`CHECK`) en `409`.
* **Capa de persistencia (`repository/`):** ejecuta consultas SQL parametrizadas con `JdbcTemplate` (previniendo inyección SQL) e invoca los procedimientos almacenados mediante `CALL`.
* **Motor PostgreSQL (`sql/`):** centraliza la integridad referencial, la concurrencia con `FOR UPDATE` y la ejecución automática de los triggers `BEFORE` y `AFTER`.

---

## Caso de uso principal: Reserva atómica de lote (`pr_reservar_lote`)

El flujo crítico del sistema garantiza que una reserva se ejecute bajo el principio de **todo o nada** sin sobreventas por concurrencia ni violaciones a las ventanas exclusivas de donación:

```mermaid
sequenceDiagram
    actor U as Usuario (UI / Thunder Client)
    participant C as OperacionController
    participant R as OperacionRepository
    participant DB as PostgreSQL (pr_reservar_lote)
    participant TR as Trigger RN-08 (BEFORE INSERT)
    participant E as ManejadorErrores

    U->>C: POST /api/operaciones/reservar (idLote, idUsuario, cantidad, metodoPago)
    C->>R: reservarLote(...)
    R->>DB: CALL pr_reservar_lote(?, ?, ?, ?)

    Note over DB: 1. Valida cantidad > 0 y usuario activo
    Note over DB: 2. SELECT ... FOR UPDATE bloquea la fila del lote
    Note over DB: 3. Valida estado ACTIVO o VENTANA_DONACION y stock suficiente

    DB->>TR: INSERT INTO ordenes_rescate (dispara BEFORE INSERT)

    alt Caso exitoso (Lote ACTIVO u ONG verificada en VENTANA_DONACION)
        Note over TR: Si es VENTANA_DONACION fija precio_unitario = 0 y metodo = DONACION
        TR-->>DB: Permite insercion (RETURN NEW)
        Note over DB: UPDATE lotes_excedentes descuenta stock y marca AGOTADO si llega a 0
        DB-->>R: COMMIT automatico de la transaccion
        R-->>C: Devuelve la orden creada
        C-->>U: HTTP 201 Created (JSON orden)
    else Caso fallido (ej. CONSUMIDOR intenta reservar lote en VENTANA_DONACION)
        TR--xDB: RAISE EXCEPTION (SQLSTATE P0001)
        Note over DB: ROLLBACK automatico (no se inserta orden ni se descuenta stock)
        DB--xR: PSQLException
        R--xE: DataAccessException
        E-->>U: HTTP 400 Bad Request (JSON con mensaje exacto del trigger)
    end
```

---
## Estructura del repositorio

```text
Ecobite/
├── docs/                                # Documentación final del proyecto
├── sql/                                 # Scripts SQL en orden de ejecución
│   ├── 01_create.sql                    # 10 tablas, PK, FK, UNIQUE y CHECK
│   ├── 02_datos.sql                     # Datos iniciales de prueba
│   ├── 03_procedimientos_triggers.sql   # 3 procedimientos almacenados y 3 triggers
│   ├── 04_vistas_indices.sql            # Vista con JOINs e índices justificados
│   └── 05_pruebas.sql                   # Script de verificación SQL
├── ecobite-api/                         # Backend Spring Boot 3.2.5 + Interfaz Web
│   ├── pom.xml
│   └── src/main/
│       ├── java/com/ecobite/
│       │   ├── EcobiteApplication.java
│       │   ├── model/                   # Modelos de dominio (5 entidades CRUD)
│       │   ├── repository/              # Acceso a datos con JdbcTemplate
│       │   └── controller/              # Controladores REST y ManejadorErrores
│       └── resources/
│           ├── application.properties   # Conexión PostgreSQL y puerto 8082
│           └── static/                  # Interfaz web (index.html, styles.css, app.js)
└── README.md
```

---

## Instalación y configuración

### Requisitos previos
* PostgreSQL 15 o superior (con pgAdmin 4 o `psql`).
* Java 17 (JDK 17) y Maven 3.9+ (o IntelliJ IDEA con soporte Maven).

### 1. Crear la base de datos y ejecutar los scripts SQL
1. Crear una base de datos vacía en PostgreSQL llamada **`Eco-bite`**.
2. Ejecutar los scripts de la carpeta `/sql/` **en orden estricto**:
   1. `sql/01_create.sql`
   2. `sql/02_datos.sql`
   3. `sql/03_procedimientos_triggers.sql`
   4. `sql/04_vistas_indices.sql`
   5. *(Opcional)* `sql/05_pruebas.sql` para validar los casos de prueba directamente en PostgreSQL.

### 2. Configurar la conexión en Spring Boot
Verificar las credenciales en `ecobite-api/src/main/resources/application.properties`:

```properties
spring.application.name=ecobite-api
server.port=8082

spring.datasource.url=jdbc:postgresql://localhost:5432/Eco-bite
spring.datasource.username=postgres
spring.datasource.password=postgres
spring.datasource.driver-class-name=org.postgresql.Driver
```

### 3. Arrancar la API y abrir la interfaz web
* **Desde IntelliJ IDEA:** abrir `ecobite-api/pom.xml` como proyecto Maven y ejecutar `EcobiteApplication.java`.
* **Desde terminal:**
```bash
cd ecobite-api
mvn spring-boot:run
```
* Abrir el navegador en **`http://localhost:8082`** para usar la interfaz web completa (Catálogo, Ofertas e Historial, Operaciones transaccionales, Impacto y Gestión CRUD).

---

## Endpoints principales

### CRUD de entidades (HTTP `200`, `201`, `204`, `404`, `409`)

| Método | URL | Descripción |
| :--- | :--- | :--- |
| `GET` / `POST` | `/api/zonas` | Listar todas las zonas / crear una zona |
| `GET` / `PUT` / `DELETE` | `/api/zonas/{id}` | Consultar, actualizar o eliminar una zona por ID |
| `GET` / `POST` | `/api/categorias` | Listar todas las categorías / crear una categoría |
| `GET` / `PUT` / `DELETE` | `/api/categorias/{id}` | Consultar, actualizar o eliminar una categoría por ID |
| `GET` / `POST` | `/api/usuarios` | Listar todos los usuarios / registrar un usuario |
| `GET` / `PUT` / `DELETE` | `/api/usuarios/{id}` | Consultar, actualizar o eliminar un usuario por ID |
| `GET` / `POST` | `/api/comercios` | Listar todos los comercios / registrar un comercio |
| `GET` / `PUT` / `DELETE` | `/api/comercios/{id}` | Consultar, actualizar o eliminar un comercio por ID |
| `GET` / `POST` | `/api/lotes` | Listar todos los lotes / publicar un lote de excedentes |
| `GET` / `PUT` / `DELETE` | `/api/lotes/{id}` | Consultar, actualizar o eliminar un lote por ID |

### Consultas avanzadas (Vista, Subconsulta, Auditoría e Impacto)

| Método | URL | Descripción |
| :--- | :--- | :--- |
| `GET` | `/api/consultas/lotes-disponibles` | Consulta la vista `vw_lotes_disponibles_detalle` (lotes con JOIN a comercio, zona y categoría) |
| `GET` | `/api/consultas/ofertas-destacadas` | Ejecuta la subconsulta de lotes activos con `precio_vigente <= AVG(precio_vigente)` |
| `GET` | `/api/consultas/historial-precios` | Lista todos los cambios tarifarios registrados por el trigger `trg_auditar_cambio_precio` |
| `GET` | `/api/consultas/lotes/{idLote}/historial-precios` | Consulta el historial de cambios de precio de un lote específico |
| `GET` | `/api/consultas/resumen-impacto` | Agrega kg rescatados, CO2 evitado e ingresos recuperados por comercio |

### Operaciones transaccionales (Procedimientos almacenados y Triggers)

| Método | URL | Descripción |
| :--- | :--- | :--- |
| `GET` | `/api/operaciones/ordenes` | Lista las órdenes de rescate con detalle de lote, comercio y usuario |
| `POST` | `/api/operaciones/reservar` | Ejecuta `CALL pr_reservar_lote(...)` (`FOR UPDATE` + trigger `BEFORE` RN-08). Errores de negocio retornan `400` |
| `POST` | `/api/operaciones/ordenes/{idOrden}/pagar` | Cambia una orden `RESERVADA` a `PAGADA` y genera su `codigo_retiro` único |
| `POST` | `/api/operaciones/precio-dinamico` | Ejecuta `CALL pr_actualizar_precio_dinamico(...)` y dispara trigger `AFTER` RN-09 |
| `POST` | `/api/operaciones/confirmar-entrega` | Ejecuta `CALL pr_confirmar_entrega(...)` y dispara trigger `AFTER` RN-10 |

---

## Integrantes del grupo

| Nombre | Código | Rol en el proyecto |
| :--- | :--- | :--- |
| Santiago Alfonso Arias | 20222020093 | Diseño de base de datos, procedimientos/triggers, API REST e interfaz web |