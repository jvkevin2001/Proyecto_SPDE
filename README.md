# SPDE — Sistema de Personal Docente

Aplicación web para administrar el directorio de profesores de la Escuela
Iztarú. Incluye autenticación, autorización por roles, cuentas docentes,
perfiles institucionales y códigos QR firmados.

## Estado actual

El sistema permite:

- Iniciar sesión con cédula nacional, DIMEX o pasaporte.
- Registrar, consultar, buscar, editar, activar, inactivar y eliminar profesores.
- Normalizar cédulas, teléfonos y correos antes de guardarlos.
- Crear una cuenta de acceso desde la configuración de cada profesor.
- Generar y restablecer contraseñas temporales.
- Obligar al usuario a cambiar su contraseña temporal en el primer ingreso.
- Mostrar al docente únicamente su perfil y su QR institucional.
- Consultar el perfil y QR desde el directorio administrativo.
- Bloquear o reactivar cuentas docentes.
- Mantener un acceso rápido exclusivo para el kiosco TI.

## Tecnologías

| Componente | Tecnología |
| --- | --- |
| Frontend | React 19, TypeScript, Vite, Tailwind CSS y TanStack Router |
| Gestor frontend | pnpm |
| Backend | Python 3.12, FastAPI y Pydantic |
| Base de datos | PostgreSQL alojado en Neon |
| Acceso a PostgreSQL | Psycopg 3 |
| Autenticación | JWT en cookie `HttpOnly` |
| Contraseñas | Argon2 |
| Servidor web | Nginx |
| Entorno local | Docker Compose |

## Arquitectura

```text
Navegador
   │ http://localhost:8080
   ▼
Nginx + React
   │ /api/*
   ▼
FastAPI
   │ conexión PostgreSQL con SSL
   ▼
Neon
```

Nginx sirve la aplicación React y actúa como proxy para `/api`. El backend no
publica directamente su puerto en el equipo anfitrión.

## Roles y permisos

### `directora`

- Accede al directorio completo.
- Administra el CRUD de profesores.
- Visualiza perfiles y códigos QR.
- Crea, bloquea y restablece cuentas docentes.

### `docente`

- Accede solamente a su propio perfil.
- Visualiza sus datos y su QR institucional.
- Debe cambiar la contraseña cuando ingresa con una clave temporal.

### `ti`

- Accede al kiosco institucional.
- No tiene permisos sobre el CRUD de profesores.

## Normalización de datos

La interfaz da formato mientras se escribe y el backend vuelve a validar y
normalizar. Esto evita que una llamada directa a la API omita las reglas.

| Tipo | Entrada aceptada | Valor almacenado |
| --- | --- | --- |
| Cédula nacional | `111111111`, `1 1111 1111` | `1-1111-1111` |
| DIMEX | 11 o 12 dígitos | Solo dígitos |
| Pasaporte | Letras y números | Mayúsculas sin separadores |
| Teléfono | `88889999`, `+506 8888 9999` | `8888-9999` |
| Correo | `NOMBRE@DOMINIO.COM` | `nombre@dominio.com` |

La misma normalización se aplica al login y a la búsqueda por cédula.

## Seguridad implementada

- JWT firmado con HS256, expiración, emisor y audiencia.
- Cookie de sesión `HttpOnly` y `SameSite=Strict`.
- Verificación del usuario activo y su rol en cada solicitud protegida.
- Autorización específica para `directora` y `docente`.
- Contraseñas almacenadas exclusivamente como hashes Argon2.
- Contraseñas temporales visibles una sola vez.
- Cambio obligatorio de contraseña temporal.
- CORS limitado a los orígenes locales configurados.
- Swagger, ReDoc y OpenAPI deshabilitados.
- Encabezados de seguridad configurados en Nginx.
- Secretos fuera de Git mediante el archivo `.env` ignorado.

Los endpoints públicos necesarios son el login, logout y health check. El
acceso rápido al kiosco es una decisión temporal del entorno actual.

## Requisitos

- Docker Desktop en ejecución.
- Docker Compose v2.
- Una base PostgreSQL en Neon con sus cadenas de conexión.

Para trabajar sin Docker en el frontend también se requiere Node.js 22 y
Corepack.

## Configuración

1. Copie el ejemplo de variables de entorno:

   ```powershell
   Copy-Item .env.example .env
   ```

2. Complete `.env` sin compartir ni versionar sus valores:

   ```env
   JWT_SECRET=secreto-aleatorio-de-al-menos-32-bytes
   ACCESS_TOKEN_MINUTES=30

   DATABASE_URL=postgresql://usuario:clave@host-pooler/base?sslmode=require
   DATABASE_URL_DIRECT=postgresql://usuario:clave@host/base?sslmode=require

   COOKIE_SECURE=false
   SEED_DEVELOPMENT_USERS=false
   DEV_DIRECTORA_PASSWORD=clave-temporal-segura
   DEV_TI_PASSWORD=otra-clave-temporal-segura
   ```

`DATABASE_URL` es la conexión pooled utilizada por la aplicación.
`DATABASE_URL_DIRECT` queda disponible para migraciones administrativas y
respaldos. En producción, `COOKIE_SECURE` debe ser `true` y el sistema debe
publicarse exclusivamente por HTTPS.

## Iniciar con Docker

Desde la raíz del repositorio:

```powershell
docker compose up -d --build
```

Abra [http://localhost:8080](http://localhost:8080).

Para revisar el estado:

```powershell
docker compose ps
docker compose logs --tail 100 backend
docker compose logs --tail 100 frontend
```

El health check interno comprueba tanto FastAPI como la conexión a PostgreSQL:

```text
GET /api/health
{"status":"ok","database":"connected"}
```

Para detener el entorno:

```powershell
docker compose down
```

## Migraciones de base de datos

Las migraciones están en `Backend/migrations` y se ejecutan en orden durante el
arranque del backend. Los scripts son transaccionales e idempotentes.

- `001_initial_postgresql.sql`: tablas, índices, relaciones y triggers.
- `002_normalize_contact_data.sql`: tipo de identificación y normalización de
  datos existentes.

También pueden ejecutarse manualmente desde el SQL Editor de Neon. Nunca deben
insertarse contraseñas en texto plano mediante SQL.

## Usuarios administrativos de desarrollo

El seed no crea docentes. Para crear de forma idempotente las cuentas locales
de Dirección y TI:

```env
SEED_DEVELOPMENT_USERS=true
DEV_DIRECTORA_PASSWORD=clave-temporal-segura
DEV_TI_PASSWORD=otra-clave-temporal-segura
```

Inicie el backend una vez y vuelva a configurar
`SEED_DEVELOPMENT_USERS=false`. Las cuentas quedan activas, almacenadas con
Argon2 y obligadas a cambiar su contraseña temporal.

## Desarrollo del frontend

```powershell
Set-Location Frontend
corepack enable
pnpm install --frozen-lockfile
pnpm dev --host
```

Comandos disponibles:

```powershell
pnpm build
pnpm lint
pnpm format
```

El repositorio utiliza exclusivamente `pnpm-lock.yaml`. No deben generarse ni
versionarse `package-lock.json`, `yarn.lock` o archivos de Bun.

## Pruebas del backend

Las pruebas de integración nunca utilizan automáticamente la base principal.
Requieren `TEST_DATABASE_URL` y rechazan cualquier base cuyo nombre no termine
en `_test`:

```powershell
$env:TEST_DATABASE_URL="postgresql://usuario:clave@host/base_test?sslmode=require"
docker compose run --rm -e TEST_DATABASE_URL backend pytest -q
```

Las pruebas reinician las tablas de esa base, por lo que debe ser exclusiva para
testing.

## Estructura principal

```text
Proyecto_SPDE/
├── Backend/
│   ├── app/                 # API, autenticación, esquemas y conexión
│   ├── migrations/          # Migraciones PostgreSQL
│   └── tests/               # Pruebas de integración protegidas
├── Frontend/
│   ├── src/components/      # Login, vistas por rol y profesores
│   └── src/lib/             # Cliente API, sesión y normalizadores
├── .env.example
├── docker-compose.yml
└── README.md
```

## Antes de producción

El estado actual es funcional para desarrollo. Antes de publicarlo se debe:

- Servir todo el sistema mediante HTTPS y activar `COOKIE_SECURE=true`.
- Sustituir el acceso rápido del kiosco por credenciales no incluidas en el
  bundle público o por un mecanismo específico de dispositivo.
- Incorporar limitación de intentos y bloqueo temporal en el login.
- Añadir protección CSRF explícita para operaciones de escritura.
- Definir expiración o rotación para los códigos QR firmados.
- Usar secretos diferentes en cada ambiente y almacenarlos en el proveedor de
  despliegue.
- Configurar respaldos y observabilidad.

## Licencia

Proyecto institucional en desarrollo. Defina la licencia antes de distribuirlo
fuera de la organización.
