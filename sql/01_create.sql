DROP TABLE IF EXISTS 
    calificaciones,
    metricas_impacto,
    historial_precios,
    ordenes_rescate,
    lotes_excedentes,
    organizaciones_ong,
    comercios,
    usuarios,
    categorias_comercio,
    zonas 
CASCADE;

CREATE TABLE zonas (
    id_zona   SERIAL      PRIMARY KEY, -- RN-01
    nombre    VARCHAR(60) NOT NULL UNIQUE, -- RN-02
    localidad VARCHAR(60) NOT NULL
);

CREATE TABLE categorias_comercio (
    id_categoria SERIAL       PRIMARY KEY, -- RN-01
    nombre       VARCHAR(50)  NOT NULL UNIQUE, -- RN-02
    descripcion  VARCHAR(150)
);

CREATE TABLE usuarios (
    id_usuario      SERIAL       PRIMARY KEY, -- RN-01
    nombre_completo VARCHAR(100) NOT NULL,
    email           VARCHAR(120) NOT NULL UNIQUE, -- RN-02
    password_hash   VARCHAR(255) NOT NULL,
    telefono        VARCHAR(20)  NOT NULL,
    rol             VARCHAR(15)  NOT NULL 
                    CHECK (rol IN ('COMERCIO', 'CONSUMIDOR', 'ONG', 'ADMIN')), -- RN-04
    activo          BOOLEAN      NOT NULL DEFAULT true, -- RN-07
    fecha_registro  TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE comercios (
    id_comercio  SERIAL       PRIMARY KEY, -- RN-01
    id_usuario   INT          NOT NULL UNIQUE 
                 REFERENCES usuarios(id_usuario) ON DELETE RESTRICT, -- RN-06
    id_zona      INT          NOT NULL 
                 REFERENCES zonas(id_zona) ON DELETE RESTRICT, -- RN-06
    id_categoria INT          NOT NULL 
                 REFERENCES categorias_comercio(id_categoria) ON DELETE RESTRICT, -- RN-06
    nit          VARCHAR(20)  NOT NULL UNIQUE, -- RN-02
    razon_social VARCHAR(120) NOT NULL,
    direccion    VARCHAR(150) NOT NULL,
    telefono     VARCHAR(20)  NOT NULL,
    hora_cierre  TIME         NOT NULL,
    verificado   BOOLEAN      NOT NULL DEFAULT false -- RN-07
);

CREATE TABLE organizaciones_ong (
    id_ong         SERIAL       PRIMARY KEY, -- RN-01
    id_usuario     INT          NOT NULL UNIQUE 
                   REFERENCES usuarios(id_usuario) ON DELETE RESTRICT, -- RN-06
    nit            VARCHAR(20)  NOT NULL UNIQUE, -- RN-02
    nombre_entidad VARCHAR(120) NOT NULL,
    direccion      VARCHAR(150) NOT NULL,
    verificada     BOOLEAN      NOT NULL DEFAULT false -- RN-07
);

CREATE TABLE lotes_excedentes (
    id_lote          SERIAL        PRIMARY KEY, -- RN-01
    id_comercio      INT           NOT NULL 
                     REFERENCES comercios(id_comercio) ON DELETE RESTRICT, -- RN-06
    titulo           VARCHAR(120)  NOT NULL,
    peso_gramos      INT           NOT NULL CHECK (peso_gramos > 0), -- RN-05
    stock_inicial    INT           NOT NULL CHECK (stock_inicial > 0), -- RN-05
    stock_disponible INT           NOT NULL,
    precio_original  NUMERIC(10,2) NOT NULL,
    precio_base      NUMERIC(10,2) NOT NULL,
    precio_minimo    NUMERIC(10,2) NOT NULL,
    precio_vigente   NUMERIC(10,2) NOT NULL,
    ventana_inicio   TIMESTAMP     NOT NULL,
    ventana_fin      TIMESTAMP     NOT NULL,
    estado_lote      VARCHAR(20)   NOT NULL DEFAULT 'ACTIVO' -- RN-07
                     CHECK (estado_lote IN ('ACTIVO', 'VENTANA_DONACION', 'AGOTADO', 'CANCELADO')), -- RN-04
    CONSTRAINT chk_stock_valido 
        CHECK (stock_disponible >= 0 AND stock_disponible <= stock_inicial), -- RN-05
    CONSTRAINT chk_precios_coherentes 
        CHECK (precio_minimo > 0 AND precio_base >= precio_minimo AND precio_original > precio_base AND precio_vigente >= 0 AND precio_vigente <= precio_base), -- RN-03
    CONSTRAINT chk_ventana_horaria 
        CHECK (ventana_fin > ventana_inicio) -- RN-04
);

CREATE TABLE ordenes_rescate (
    id_orden         SERIAL        PRIMARY KEY, -- RN-01
    id_lote          INT           NOT NULL 
                     REFERENCES lotes_excedentes(id_lote) ON DELETE RESTRICT, -- RN-06
    id_usuario       INT           NOT NULL 
                     REFERENCES usuarios(id_usuario) ON DELETE RESTRICT, -- RN-06
    cantidad         INT           NOT NULL CHECK (cantidad > 0), -- RN-05
    precio_unitario  NUMERIC(10,2) NOT NULL CHECK (precio_unitario >= 0), -- RN-03
    metodo_pago      VARCHAR(20),
    estado_orden     VARCHAR(15)   NOT NULL DEFAULT 'RESERVADA' -- RN-07
                     CHECK (estado_orden IN ('RESERVADA', 'PAGADA', 'ENTREGADA', 'EXPIRADA', 'CANCELADA')), -- RN-04
    codigo_retiro    VARCHAR(15)   UNIQUE, -- RN-02
    fecha_reserva    TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    fecha_expiracion TIMESTAMP     NOT NULL,
    CONSTRAINT chk_expiracion_orden 
        CHECK (fecha_expiracion > fecha_reserva) -- RN-04
);

CREATE TABLE historial_precios (
    id_historial    SERIAL        PRIMARY KEY, -- RN-01
    id_lote         INT           NOT NULL 
                    REFERENCES lotes_excedentes(id_lote) ON DELETE CASCADE, -- RN-06, RN-09
    precio_anterior NUMERIC(10,2) NOT NULL CHECK (precio_anterior >= 0), -- RN-03
    precio_nuevo    NUMERIC(10,2) NOT NULL CHECK (precio_nuevo >= 0), -- RN-03
    stock_momento   INT           NOT NULL CHECK (stock_momento >= 0), -- RN-05
    fecha_cambio    TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE metricas_impacto (
    id_metrica           SERIAL        PRIMARY KEY, -- RN-01
    id_comercio          INT           NOT NULL 
                         REFERENCES comercios(id_comercio) ON DELETE RESTRICT, -- RN-06, RN-10
    anio                 INT           NOT NULL CHECK (anio >= 2024), -- RN-04
    mes                  INT           NOT NULL CHECK (mes BETWEEN 1 AND 12), -- RN-04
    kg_rescatados        NUMERIC(10,2) NOT NULL DEFAULT 0.00 CHECK (kg_rescatados >= 0), -- RN-05, RN-07
    co2_evitado_kg       NUMERIC(10,2) NOT NULL DEFAULT 0.00 CHECK (co2_evitado_kg >= 0), -- RN-05, RN-07
    ingresos_recuperados NUMERIC(12,2) NOT NULL DEFAULT 0.00 CHECK (ingresos_recuperados >= 0), -- RN-03, RN-07
    CONSTRAINT uq_metrica_comercio_periodo 
        UNIQUE (id_comercio, anio, mes) -- RN-02
);

CREATE TABLE calificaciones (
    id_calificacion SERIAL       PRIMARY KEY, -- RN-01
    id_orden        INT          NOT NULL UNIQUE 
                    REFERENCES ordenes_rescate(id_orden) ON DELETE CASCADE, -- RN-02, RN-06
    puntaje         INT          NOT NULL CHECK (puntaje BETWEEN 1 AND 5), -- RN-04
    comentario      VARCHAR(300),
    fecha           TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP
);