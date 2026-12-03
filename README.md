# Expedientes Médicos

Aplicación web para gestionar expedientes clínicos: pacientes, historia clínica, consultas con signos vitales, recetas en PDF, expediente imprimible (JasperReports), agenda de citas y usuarios con roles.

| Capa      | Tecnología                                                                 |
|-----------|----------------------------------------------------------------------------|
| Backend   | Java 25, Spring Boot 4.1 (Web MVC, Data JPA, Security + JWT, Flyway), OpenPDF, JasperReports 7 |
| Base de datos | PostgreSQL 17 (Docker)                                                 |
| Frontend  | Next.js 16 (App Router, TypeScript), Tailwind CSS 4, shadcn/ui, TanStack Query, React Hook Form + Zod |

```
ProyectoExpedientesMedicos/
├── docker-compose.yml   # PostgreSQL
├── backend/             # API REST Spring Boot (puerto 8080)
└── frontend/            # Next.js (puerto 3000)
```

## Cómo ejecutarlo

Requisitos: Java 21+ (probado con 25), Node 20+, Docker.

```bash
# 1. Base de datos
docker compose up -d

# 2. Backend (aplica las migraciones y crea los usuarios demo)
cd backend
./mvnw spring-boot:run

# 3. Frontend (en otra terminal)
cd frontend
cp .env.example .env.local   # solo la primera vez
npm install
npm run dev
```

Abre http://localhost:3000.

### Usuarios de demostración

| Usuario     | Contraseña     | Rol           |
|-------------|----------------|---------------|
| `admin`     | `admin123`     | Administrador |
| `medico`    | `medico123`    | Médico        |
| `recepcion` | `recepcion123` | Recepción     |

## Despliegue

Todo va en Railway: tres servicios (`Postgres`, `backend` y `frontend`) conectados a este mismo repositorio. Los pasos están en [DEPLOY.md](DEPLOY.md). Variables de producción: `USUARIOS_DEMO=false` + `ADMIN_PASSWORD` (solo se crea el admin) y `SWAGGER_ENABLED=false`.

## Roles y permisos

| Módulo                         | Admin | Médico | Recepción |
|--------------------------------|:-----:|:------:|:---------:|
| Pacientes (datos generales)    | ✔     | ✔      | ✔         |
| Expediente clínico             | ✔     | ✔      | ✘         |
| Consultas y recetas            | ✔     | ✔      | ✘         |
| Imprimir expediente (reporte)  | ✔     | ✔      | ✘         |
| Citas                          | ✔     | ✔      | ✔         |
| Usuarios                       | ✔     | ✘      | ✘         |
| Dar de baja pacientes          | ✔     | ✘      | ✘         |

Una consulta solo la puede editar el médico que la registró (o un administrador). Los pacientes y usuarios no se borran: se desactivan (baja lógica) para conservar el historial clínico.

## Arquitectura

```
Navegador ──▶ Next.js ──────────────────────────────▶ Spring Boot ──▶ PostgreSQL
              │ proxy.ts: redirige a /login sin sesión   │ valida JWT y roles
              │ /api/session: login, guarda el JWT       │ (@PreAuthorize)
              │   en una cookie httpOnly                 │
              │ /api/backend/*: reenvía a /api/* con     │
              │   el header Authorization                │
```

- El navegador **nunca ve el token**: queda en una cookie httpOnly y el route handler `app/api/backend/[...path]` lo agrega al reenviar cada petición. Así no hace falta configurar CORS en el día a día.
- La autorización real vive en el backend; el frontend solo oculta lo que el rol no puede usar.

### Backend (`backend/src/main/java/com/expedientes`)

Organizado por módulo; cada uno tiene `Entity`, `Repository`, `Service`, `Controller` y DTOs (`record`):

- `auth/`: login (`POST /api/auth/login`), usuario actual (`GET /api/auth/me`) y generación del JWT
- `usuario/`: CRUD de usuarios (solo ADMIN) y lista de médicos para agendar
- `paciente/`: pacientes con búsqueda paginada, más el expediente (1:1) con antecedentes y alergias
- `consulta/`: notas médicas con signos vitales e IMC calculado
- `receta/`: recetas con varios medicamentos y su PDF (`GET /api/recetas/{id}/pdf`)
- `reporte/`: reportes con JasperReports; el expediente del paciente en PDF (`GET /api/reportes/pacientes/{id}/expediente`) a partir de la plantilla `src/main/resources/reportes/expediente.jrxml`
- `cita/`: agenda que valida que un médico no tenga dos citas traslapadas
- `config/`: seguridad, JPA auditing (`created_by`, `created_at`, `updated_at`) y OpenAPI
- `common/`: manejo de errores uniforme (`{status, message, fields}`) y paginación

El esquema está en `src/main/resources/db/migration` (Flyway). La documentación interactiva de la API está en http://localhost:8080/swagger-ui.html (usa *Authorize* con el token del login).

### Frontend (`frontend/`)

- `app/login`: inicio de sesión
- `app/(dashboard)/`: inicio, `pacientes`, `pacientes/[id]` (pestañas: expediente, consultas, recetas, citas, datos), `pacientes/[id]/consultas/nueva`, `consultas/[id]` (detalle y receta), `citas`, `usuarios`
- `lib/api.ts`: cliente HTTP; `lib/types.ts`: tipos de los DTOs
- `components/`: formularios (paciente, consulta, receta, cita, usuario) y componentes de shadcn/ui en `components/ui`

## Pruebas

```bash
cd backend
./mvnw test   # requiere Docker: levanta un PostgreSQL temporal con Testcontainers
```

Incluye pruebas unitarias de la validación de choques de citas y pruebas de integración (login, 401/403 por rol, consulta → receta → PDF, expediente impreso con JasperReports).

## Configuración

Variables de entorno del backend (todas tienen valores por defecto para desarrollo):

| Variable | Por defecto |
|----------|-------------|
| `DB_URL`, `DB_USER`, `DB_PASSWORD` | `jdbc:postgresql://localhost:5432/expedientes`, `expedientes`, `expedientes` |
| `JWT_SECRET` | clave de desarrollo; **cámbiala** fuera de tu máquina (mínimo 32 caracteres) |
| `CLINICA_NOMBRE`, `CLINICA_DIRECCION`, `CLINICA_TELEFONO` | datos que aparecen en el encabezado de la receta |

Frontend: `BACKEND_URL` en `frontend/.env.local` (por defecto `http://localhost:8080`).

Para borrar todos los datos y empezar de cero: `docker compose down -v && docker compose up -d`.
