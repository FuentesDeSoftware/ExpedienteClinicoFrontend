-- Esquema inicial del sistema de expedientes médicos

CREATE TABLE usuarios (
    id                  BIGSERIAL PRIMARY KEY,
    username            VARCHAR(50)  NOT NULL UNIQUE,
    password            VARCHAR(100) NOT NULL,
    nombre              VARCHAR(150) NOT NULL,
    rol                 VARCHAR(20)  NOT NULL,
    cedula_profesional  VARCHAR(30),
    especialidad        VARCHAR(100),
    activo              BOOLEAN      NOT NULL DEFAULT TRUE,
    created_at          TIMESTAMP,
    updated_at          TIMESTAMP,
    created_by          VARCHAR(50)
);

CREATE TABLE pacientes (
    id                           BIGSERIAL PRIMARY KEY,
    nombre                       VARCHAR(100) NOT NULL,
    apellidos                    VARCHAR(150) NOT NULL,
    curp                         VARCHAR(18) UNIQUE,
    fecha_nacimiento             DATE         NOT NULL,
    sexo                         VARCHAR(10)  NOT NULL,
    tipo_sangre                  VARCHAR(5),
    telefono                     VARCHAR(20),
    email                        VARCHAR(150),
    direccion                    VARCHAR(255),
    contacto_emergencia_nombre   VARCHAR(150),
    contacto_emergencia_telefono VARCHAR(20),
    activo                       BOOLEAN      NOT NULL DEFAULT TRUE,
    created_at                   TIMESTAMP,
    updated_at                   TIMESTAMP,
    created_by                   VARCHAR(50)
);

CREATE INDEX idx_pacientes_nombre ON pacientes (lower(nombre), lower(apellidos));

CREATE TABLE expedientes (
    id                              BIGSERIAL PRIMARY KEY,
    paciente_id                     BIGINT NOT NULL UNIQUE REFERENCES pacientes (id),
    antecedentes_heredofamiliares   TEXT,
    antecedentes_patologicos        TEXT,
    antecedentes_no_patologicos     TEXT,
    antecedentes_gineco_obstetricos TEXT,
    alergias                        TEXT,
    medicamentos_actuales           TEXT,
    notas                           TEXT,
    created_at                      TIMESTAMP,
    updated_at                      TIMESTAMP,
    created_by                      VARCHAR(50)
);

CREATE TABLE consultas (
    id                  BIGSERIAL PRIMARY KEY,
    paciente_id         BIGINT    NOT NULL REFERENCES pacientes (id),
    medico_id           BIGINT    NOT NULL REFERENCES usuarios (id),
    fecha               TIMESTAMP NOT NULL,
    motivo              VARCHAR(255) NOT NULL,
    padecimiento_actual TEXT,
    peso                DOUBLE PRECISION,
    talla               DOUBLE PRECISION,
    presion_arterial    VARCHAR(10),
    frecuencia_cardiaca INTEGER,
    frecuencia_respiratoria INTEGER,
    temperatura         DOUBLE PRECISION,
    saturacion_oxigeno  INTEGER,
    exploracion_fisica  TEXT,
    diagnostico         TEXT      NOT NULL,
    tratamiento         TEXT,
    notas               TEXT,
    created_at          TIMESTAMP,
    updated_at          TIMESTAMP,
    created_by          VARCHAR(50)
);

CREATE INDEX idx_consultas_paciente ON consultas (paciente_id, fecha DESC);

CREATE TABLE citas (
    id                BIGSERIAL PRIMARY KEY,
    paciente_id       BIGINT      NOT NULL REFERENCES pacientes (id),
    medico_id         BIGINT      NOT NULL REFERENCES usuarios (id),
    fecha_hora        TIMESTAMP   NOT NULL,
    duracion_minutos  INTEGER     NOT NULL,
    motivo            VARCHAR(255),
    estado            VARCHAR(20) NOT NULL,
    created_at        TIMESTAMP,
    updated_at        TIMESTAMP,
    created_by        VARCHAR(50)
);

CREATE INDEX idx_citas_medico_fecha ON citas (medico_id, fecha_hora);

CREATE TABLE recetas (
    id                     BIGSERIAL PRIMARY KEY,
    consulta_id            BIGINT    NOT NULL UNIQUE REFERENCES consultas (id),
    fecha                  TIMESTAMP NOT NULL,
    indicaciones_generales TEXT,
    created_at             TIMESTAMP,
    updated_at             TIMESTAMP,
    created_by             VARCHAR(50)
);

CREATE TABLE receta_items (
    id           BIGSERIAL PRIMARY KEY,
    receta_id    BIGINT       NOT NULL REFERENCES recetas (id) ON DELETE CASCADE,
    medicamento  VARCHAR(200) NOT NULL,
    dosis        VARCHAR(100) NOT NULL,
    frecuencia   VARCHAR(100) NOT NULL,
    duracion     VARCHAR(100),
    indicaciones VARCHAR(255)
);
