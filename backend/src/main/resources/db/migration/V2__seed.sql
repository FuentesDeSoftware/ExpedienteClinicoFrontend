-- Pacientes de ejemplo (los usuarios demo se crean en DataInitializer para cifrar sus contraseñas)

INSERT INTO pacientes (nombre, apellidos, curp, fecha_nacimiento, sexo, tipo_sangre, telefono, email, direccion,
                       contacto_emergencia_nombre, contacto_emergencia_telefono, activo, created_at, updated_at, created_by)
VALUES ('María', 'González López', 'GOLM850312MDFNPR01', '1985-03-12', 'FEMENINO', 'O+', '5512345678',
        'maria.gonzalez@example.com', 'Calle Reforma 123, CDMX', 'Juan González', '5587654321', TRUE, now(), now(), 'seed'),
       ('José', 'Hernández Ruiz', 'HERJ900725HDFRZS02', '1990-07-25', 'MASCULINO', 'A+', '5523456789',
        'jose.hernandez@example.com', 'Av. Insurgentes 456, CDMX', 'Ana Ruiz', '5576543210', TRUE, now(), now(), 'seed'),
       ('Lucía', 'Martínez Pérez', 'MAPL120108MDFRRC03', '2012-01-08', 'FEMENINO', 'B-', '5534567890',
        NULL, 'Calle Juárez 789, CDMX', 'Carmen Pérez', '5565432109', TRUE, now(), now(), 'seed');

INSERT INTO expedientes (paciente_id, antecedentes_heredofamiliares, antecedentes_patologicos,
                         antecedentes_no_patologicos, alergias, medicamentos_actuales, created_at, updated_at, created_by)
SELECT id, 'Madre con diabetes tipo 2', 'Hipertensión arterial desde 2019', 'No fuma, ejercicio 3 veces por semana',
       'Penicilina', 'Losartán 50 mg cada 24 h', now(), now(), 'seed'
FROM pacientes WHERE curp = 'GOLM850312MDFNPR01';

INSERT INTO expedientes (paciente_id, antecedentes_heredofamiliares, antecedentes_patologicos,
                         antecedentes_no_patologicos, alergias, medicamentos_actuales, created_at, updated_at, created_by)
SELECT id, 'Padre con hipertensión', 'Ninguno', 'Fumador ocasional', 'Ninguna conocida', NULL, now(), now(), 'seed'
FROM pacientes WHERE curp = 'HERJ900725HDFRZS02';

INSERT INTO expedientes (paciente_id, antecedentes_heredofamiliares, antecedentes_patologicos,
                         antecedentes_no_patologicos, alergias, medicamentos_actuales, created_at, updated_at, created_by)
SELECT id, 'Sin antecedentes relevantes', 'Asma leve intermitente', 'Esquema de vacunación completo', 'Polen',
       'Salbutamol inhalado PRN', now(), now(), 'seed'
FROM pacientes WHERE curp = 'MAPL120108MDFRRC03';
