# Auth Services

Microservicio de autenticación construido con **Express 5**, **TypeScript**, **Drizzle ORM** y **PostgreSQL**. Incluye registro, login con JWT y publicación de eventos de notificación a través de **Redis Pub/Sub**.

## Stack

- **Runtime:** Node.js 22
- **Framework:** Express 5
- **Lenguaje:** TypeScript
- **ORM:** Drizzle ORM
- **Base de datos:** PostgreSQL 16
- **Cache / Pub-Sub:** Redis 7
- **Validación:** Zod
- **Hashing:** Argon2
- **Auth:** JSON Web Tokens (JWT)
- **Package Manager:** pnpm

## Estructura del proyecto

```
src/
├── app.ts                          # Entry point
├── errors.ts                       # Custom error classes
├── express.d.ts                    # Type augmentation for Express Request
├── db/
│   ├── index.ts                    # Drizzle + pg Pool setup
│   ├── schema.ts                   # Users table schema
│   └── migrations/                 # Drizzle Kit migrations
├── middleware/
│   ├── auth.middleware.ts          # JWT verification middleware
│   └── validate.middleware.ts      # Zod request body validation
└── modules/
    ├── auth/
    │   ├── auth.controller.ts      # Route handlers
    │   ├── auth.route.ts           # Route definitions
    │   ├── auth.service.ts         # Business logic
    │   └── schema.ts               # Zod schemas & DTOs
    └── send/
        ├── notificationEvent.schema.ts
        ├── publish.schema.ts
        └── send.ts                 # Redis publish helper
```

## Requisitos previos

- Node.js >= 22
- pnpm >= 10
- PostgreSQL 16
- Redis 7

## Instalación

```bash
# Clonar el repositorio
git clone <repo-url>
cd auth-services

# Instalar dependencias
pnpm install

# Copiar variables de entorno
cp .env.example .env
# Editar .env con tus valores
```

## Variables de entorno

| Variable       | Descripción                                  | Ejemplo                                          |
| -------------- | -------------------------------------------- | ------------------------------------------------ |
| `PORT`         | Puerto del servidor                          | `3000`                                           |
| `DATABASE_URL` | Connection string de PostgreSQL              | `postgres://postgres:password@localhost:5432/authdb` |
| `JWT_SECRET`   | Clave secreta para firmar/verificar tokens   | (generar con `openssl rand -hex 32`)             |
| `REDIS_URL`    | Connection string de Redis                   | `redis://localhost:6379`                         |

## Desarrollo

```bash
# Ejecutar en modo desarrollo (hot reload)
pnpm dev

# Generar migraciones de Drizzle
pnpm generate

# Aplicar migraciones
pnpm migrate
```

## Docker

### Imagen standalone

```bash
docker build -t auth-services .
docker run -p 3000:3000 --env-file .env auth-services
```

### Con Docker Compose (recomendado)

Desde la raíz del proyecto (`microservicio/`):

```bash
# Levantar todos los servicios (postgres, redis, auth)
docker compose up -d

# Ver logs
docker compose logs -f auth-services

# Detener
docker compose down
```

> **Nota:** Antes de iniciar, asegúrate de configurar `JWT_SECRET` como variable de entorno o en un archivo `.env` en la raíz del proyecto.

## API Endpoints

### `POST /api/register`

Registra un nuevo usuario.

**Body:**

```json
{
  "email": "user@example.com",
  "password": "min8chars",
  "is_admin": false
}
```

**Respuesta (201):**

```json
{
  "message": "user registered successfully",
  "user": {
    "id": "uuid",
    "email": "user@example.com"
  }
}
```

---

### `POST /api/login`

Inicia sesión y devuelve un JWT.

**Body:**

```json
{
  "email": "user@example.com",
  "password": "min8chars"
}
```

**Respuesta (200):**

```json
{
  "message": "Login successfull",
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "token": "eyJhbGciOi..."
  }
}
```

---

### `GET /api/me`

Devuelve la información del usuario autenticado.

**Headers:**

```
Authorization: Bearer <token>
```

**Respuesta (200):**

```json
{
  "data": {
    "id": "uuid",
    "email": "user@example.com",
    "isAdmin": false
  }
}
```

## Licencia

ISC