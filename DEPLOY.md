# Despliegue en Railway

Todo va en un proyecto de Railway con tres servicios conectados al mismo repositorio:

```
Navegador ──HTTPS──▶ frontend (Next.js, público) ──red privada──▶ backend (Spring Boot, privado) ──red privada──▶ Postgres
```

| Servicio | Root Directory | Config-as-code | Dominio público |
|---|---|---|---|
| `Postgres` | — | — | No |
| `backend` | `backend` | `/backend/railway.json` | **No** |
| `frontend` | `frontend` | `/frontend/railway.json` | Sí |

- Railway no aplica el Root Directory al archivo de configuración. Por eso la ruta de `railway.json` se escribe completa, empezando con `/`.
- Cada `railway.json` tiene *watch paths*: un push que solo cambia `frontend/` no vuelve a desplegar el backend, y al revés.
- El navegador solo habla con Next.js, y Next.js llama al backend desde el servidor. La API no queda expuesta a internet.

## 1. Subir el proyecto a GitHub

```bash
git add .
git commit -m "Versión inicial de Expedientes Médicos"
gh repo create expedientes-medicos --private --source . --push
```

## 2. Base de datos

En [railway.com](https://railway.com), crea un proyecto nuevo con **Database → PostgreSQL**. El servicio debe llamarse `Postgres`.

## 3. Backend

1. **New → GitHub Repo** → elige el repositorio. Renombra el servicio a `backend` (*Settings → Service Name*).
2. *Settings → Source → Root Directory* = `backend`.
3. *Settings → Config-as-code → Railway Config File* = `/backend/railway.json`.
4. En *Variables → Raw Editor* pega esto:

```env
PORT=8080
DB_URL=jdbc:postgresql://${{Postgres.PGHOST}}:${{Postgres.PGPORT}}/${{Postgres.PGDATABASE}}
DB_USER=${{Postgres.PGUSER}}
DB_PASSWORD=${{Postgres.PGPASSWORD}}
JWT_SECRET=<salida de: openssl rand -base64 48>
ADMIN_PASSWORD=<contraseña del admin, mínimo 8 caracteres>
USUARIOS_DEMO=false
SWAGGER_ENABLED=false
CLINICA_NOMBRE=Clínica Médica Demo
CLINICA_DIRECCION=Av. Siempre Viva 742, Ciudad de México
CLINICA_TELEFONO=55 1234 5678
```

5. **No generes dominio público.** En los logs debe aparecer `Started BackendApplication`.

Con `USUARIOS_DEMO=false`, la primera vez solo se crea el usuario `admin` con `ADMIN_PASSWORD`. Si falta esa variable, el backend no arranca.

## 4. Frontend

1. **New → GitHub Repo** → el mismo repositorio. Renombra el servicio a `frontend`.
2. *Root Directory* = `frontend`. *Railway Config File* = `/frontend/railway.json`.
3. En *Variables* agrega:

```env
BACKEND_URL=http://${{backend.RAILWAY_PRIVATE_DOMAIN}}:${{backend.PORT}}
```

4. En *Settings → Networking* pulsa **Generate Domain**. Esa es la URL de la app.

## 5. Primer acceso

1. Entra con `admin` y la contraseña de `ADMIN_PASSWORD`.
2. Crea los usuarios reales (médicos y recepción).
3. Da de baja a los 3 pacientes de ejemplo que carga `V2__seed.sql`.
4. Imprime un expediente para confirmar que JasperReports funciona.

## Mantenimiento

- **Publicar cambios**: haz `git push` a `main`. Solo se vuelve a desplegar el servicio cuya carpeta cambió. Flyway aplica las migraciones al arrancar el backend.
- **Respaldos**: activa los backups en el servicio `Postgres`. Para tener una copia propia: `pg_dump "$DATABASE_PUBLIC_URL" -Fc -f expedientes-$(date +%F).dump`.

## Problemas comunes

| Síntoma | Causa y solución |
|---|---|
| "No se pudo conectar con el servidor" al iniciar sesión | `BACKEND_URL` está mal o el backend no ha arrancado. El servicio debe llamarse `backend` y tener `PORT=8080`. |
| El login vuelve a pedir sesión | La cookie es `secure`: entra por la URL `https://` del frontend. |
| El backend no arranca por `ADMIN_PASSWORD` | Defínela (mínimo 8 caracteres). |
| Error de conexión a la base | El servicio de la base debe llamarse `Postgres`. |
| Se ignora `railway.json` | La ruta del config file debe ser absoluta: `/backend/railway.json` y `/frontend/railway.json`. |
| Reinicios por `OutOfMemoryError` | El backend necesita unos 512 MB de RAM. |
