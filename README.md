# Microservicios - Auth & Notifications

Arquitectura de microservicios para autenticación de usuarios y notificaciones en tiempo real. Construido con **Node.js**, **TypeScript**, **Docker** y comunicación entre servicios mediante **Redis Pub/Sub**.

## Arquitectura

```
┌────────────────────┐         ┌─────────────────────────┐
│                    │         │                         │
│   auth-services    │         │  notification-service   │
│   (Express 5)      │         │  (Express 5 + Socket.IO)│
│                    │         │                         │
│  POST /api/register│  Redis  │  Redis Subscriber       │
│  POST /api/login   │────────▶│       │                 │
│  GET  /api/me      │ Pub/Sub │       ▼                 │
│                    │         │  Bull Queue              │
└────────┬───────────┘         │   ├─ welcome-email ──▶ Resend
         │                     │   └─ ws-notify ─────▶ Socket.IO
         │                     │                         │
         ▼                     └─────────────────────────┘
   ┌──────────┐          ┌───────────┐
   │PostgreSQL│          │   Redis   │
   │  (users) │          │ (pub/sub  │
   │          │          │  + queues)│
   └──────────┘          └───────────┘
```

## Servicios

### [auth-services](./auth-services)
Microservicio de autenticación con registro, login y verificación JWT.

- **Puerto:** 3000
- **Stack:** Express 5, Drizzle ORM, PostgreSQL, Argon2, JWT
- **Endpoints:** `/api/register`, `/api/login`, `/api/me`
- Al registrar un usuario, publica un evento `user.registered` en Redis

### [notification-service](./notification-service)
Microservicio de notificaciones que consume eventos y los despacha vía email y WebSockets.

- **Puerto:** 4000
- **Stack:** Express 5, Bull, Resend, Socket.IO, Redis
- Escucha eventos en Redis canal `notify:events`
- Encola y procesa envío de emails (Resend) y notificaciones WebSocket
- **Health check:** `GET /health`

## Flujo completo

1. Un usuario se registra en `auth-services` (`POST /api/register`)
2. `auth-services` guarda el usuario en PostgreSQL y publica un evento en Redis (`notify:events`)
3. `notification-service` recibe el evento via Redis Pub/Sub
4. El evento se encola en Bull con dos jobs:
   - `welcome-email` → Envía email de bienvenida con Resend
   - `ws-notify` → Emite notificación al usuario conectado via Socket.IO

## Infraestructura

| Servicio             | Imagen            | Puerto |
| -------------------- | ----------------- | ------ |
| PostgreSQL           | `postgres:16`     | 5432   |
| Redis                | `redis:7-alpine`  | 6379   |
| auth-services        | Build local       | 3000   |
| notification-service | Build local       | 4000   |

## Requisitos previos

- Docker y Docker Compose
- Node.js >= 22 y pnpm >= 10 (para desarrollo local)

## Inicio rápido

### 1. Configurar variables de entorno

Crear un archivo `.env` en la raíz del proyecto:

```env
POSTGRES_PASSWORD=tu_password_segura
JWT_SECRET=tu_jwt_secret
RESEND_API_KEY=re_tu_api_key
MAIL_FROM=onboarding@resend.dev
```

> Genera un JWT_SECRET con: `openssl rand -hex 32`

### 2. Levantar los servicios

```bash
docker compose up -d --build
```

### 3. Ejecutar migraciones

```bash
cd auth-services
npx drizzle-kit migrate
```

### 4. Probar

```bash
# Registrar usuario (dispara email de bienvenida)
curl -X POST http://localhost:3000/api/register \
  -H "Content-Type: application/json" \
  -d '{"email": "tu@email.com", "password": "12345678"}'

# Login
curl -X POST http://localhost:3000/api/login \
  -H "Content-Type: application/json" \
  -d '{"email": "tu@email.com", "password": "12345678"}'

# Obtener usuario autenticado
curl http://localhost:3000/api/me \
  -H "Authorization: Bearer <token>"

# Health check notification-service
curl http://localhost:4000/health
```

## Desarrollo local

Cada servicio puede ejecutarse de forma independiente:

```bash
# auth-services
cd auth-services
cp .env.example .env  # configurar valores
pnpm install
pnpm dev

# notification-service
cd notification-service
cp .env.example .env  # configurar valores
pnpm install
pnpm dev
```

> Requiere PostgreSQL y Redis corriendo localmente o via Docker Compose.

## Comandos útiles

```bash
# Ver logs de todos los servicios
docker compose logs -f

# Ver logs de un servicio específico
docker compose logs -f auth-services
docker compose logs -f notification-service

# Reconstruir un servicio
docker compose up -d --build auth-services

# Detener todo
docker compose down

# Detener y borrar volúmenes (reset completo)
docker compose down -v
```

## Estructura del proyecto

```
microservicio/
├── docker-compose.yml              # Orquestación de todos los servicios
├── .gitignore
├── README.md                       # Este archivo
├── auth-services/
│   ├── Dockerfile
│   ├── .dockerignore
│   ├── .env.example
│   ├── README.md
│   ├── package.json
│   ├── tsconfig.json
│   ├── drizzle.config.ts
│   └── src/
│       ├── app.ts
│       ├── errors.ts
│       ├── express.d.ts
│       ├── db/
│       ├── middleware/
│       └── modules/
│           ├── auth/
│           └── send/
└── notification-service/
    ├── dockerfile
    ├── .dockerignore
    ├── .env.example
    ├── README.md
    ├── package.json
    ├── tsconfig.json
    └── src/
        ├── app.ts
        └── services/
```

## Licencia

ISC
